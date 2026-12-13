# Round 15 proposal C: a glance index, with ruthless cuts

Proposal C of round 15. Angle: **mobile first, every hub is an index of equal tiles, every detail page carries the content, and one menu shows the whole site.** It answers the owner's note on round 14:

> "While it looks good to be exhaustive, the web feels so busy, like there are just too much info i dont really know where to navigate, hence why i requested for apple type web design. 1. Really remove what is unnecessary 2. Think through where a customer might press and get at a glance of all the sections first before making the next choice rather than dumping everything upfront 3. It still has to be complete nonetheless"

Inputs: the three round-15 audits (`audit-shell-home.md`, `audit-airport.md`, `audit-help-corp.md`, all on HEAD `93494fd`), the round-14 spec and the design system. I also looked at the running build on port 3702 (first screens of home, KLIA, Penang, Pangkor, KLIA transport and parking, help and corporate, in English and Malay, at 390 and 1440 px; scratch captures in `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/proposal-c/`). No source file was edited and nothing is committed.

**About the numbers.** Heights and choice counts marked "today" are the auditors' measurements. Every figure for the proposed design is a **design estimate** made from the auditors' block heights and the component sizes given here. None of them has been measured, because nothing has been built. Section 7 lists the figures to measure on the build.

---

## 0. The proposal on one page

1. **One pattern for the whole site: index, then detail.** The home page, every airport, Help, Travel guides and Corporate each open on a grid of equal tiles. A tile carries a name and **one line that answers**: "KL Sentral in 28 min, from RM 55", "4 car parks · long stay at most RM 32 a day (Estimate)", "214 shops and restaurants". There is nothing else on a hub. The content lives on the detail pages, and long reference material sits in disclosures that are closed until tapped.
2. **One menu holds the whole site map.** The global navigation drops from 6 plain links to **4 groups: Flights, Airport, Travel guides, Help**. On the desktop, each group word opens the same panel, which lists every destination of all four groups by name, plus a "More from Malaysia Airports" row. On the phone, the Menu sheet shows the same four groups on one screen, each with a one-line preview of what it holds; one tap opens that group's full list, also on one screen. The footer repeats the whole map as the complete directory, folded into tap-to-open rows on the phone.
3. **One control says where you are: the airport pill.** Choosing an airport now takes you to it. Once an airport is chosen, the pill in the header ("KUL T1 ▾") opens that airport's sheet on every page: all its sections at a glance (today's phone "Sections" panel), the terminal switch and "Change airport". The airport band and the 9 section tabs go: 2 of the 5 stacked bars.
4. **Say it once.** Each fact, contact, notice, preview and disclaimer gets one home. The flight preview stays only on the home page (5 rows). The contact channels move to one contact page. The label legend moves to one place (About this prototype). The concept disclaimer appears once up front (the banner) and once in the footer's legal line.
5. **Show only what exists.** Coming-soon sections leave the tiles, the menus and the pill sheet. One quiet line names what is not yet available at that airport, and every coming-soon URL keeps working with a short page.
6. **Honest without chatter.** The concept banner and the trademark credit stay. Every simulated value keeps a "Demo" tag. "Estimated" and "Suggestion" tags stay where they apply, and "Official" becomes the untagged default (an owner decision, section 6.3). Each detail page ends with **one** "Sources and dates" disclosure that holds its sources, the dates and a link to "What we have not checked here".

| Measure (estimates for the proposal) | Today | Proposed |
|---|---:|---:|
| Home page, phone | 10,422 px (12.3 screens) | about 3,600 px (4.3 screens) |
| Home, first-screen choices, phone / desktop | 21 / 28 | 11 / 14 |
| KLIA hub, phone | 9,591 px | about 1,800 px |
| KLIA Shops and food, phone | 32,109 px | about 3,000 px (the whole list one tap away) |
| Help centre, phone | 11,081 px | about 1,800 px |
| Corporate overview, phone | 9,197 px | about 1,900 px |
| Footer, phone | 1,818 px on every page | about 650 px folded |
| Chrome on the phone's first screen | 205 px (24 %) | 187 px (22 %); airport pages 187 px against 261 px (31 %) |
| Global navigation items | 6 links, nothing opens | 4 groups, one panel listing about 45 destinations by name |
| Most taps from home to any page, phone | 5 taps plus up to 10 screens of scrolling (a news article); some pages unreachable | 4 taps, no long scroll; every page reachable |

---

## 1. Principles, and how each answers the owner

| # | Principle | What it means in practice | Point 1: remove what is unnecessary | Point 2: see all sections first, then choose | Point 3: still complete |
|---|---|---|---|---|---|
| P1 | **Index, then detail** | A hub is a title, one line and equal tiles. A tile is a name plus one answering line. Hubs carry no previews, statistics, promos or legends. | Hub pages lose 70 to 80 % of their height (KLIA hub 7,627 → about 1,000 px of body). | The first or second screen of every hub shows every section of that hub at once. | Every section of the hub is a tile. Nothing is reachable only by scrolling. |
| P2 | **One menu is the site map** | Desktop: 4 group words open one panel listing every destination by name. Phone: Menu → 4 groups with a preview line → each group's full list. The footer is the full directory. | The 6 plain links, the utility row and the 28-control phone sheet are replaced by one structure. | The whole site is visible in one panel (desktop) or in two short screens (phone) before you commit. | Terminal map, Parking, Lounges, Transit, the airport overview, every guide, every help topic and every corporate page are named in the menu (today none of them are). |
| P3 | **One control for "where"** | The airport pill chooses an airport and takes you there; once chosen, it opens that airport's sections on every page. | The airport band, the 9 tabs, the hub's 3 tile groups and the 4 task buttons go. | Any section of the chosen airport is 2 taps from any page. | All of an airport's ready sections are in the pill sheet, the Airport menu group and the airport's index. |
| P4 | **Say it once** | Every fact, preview, notice, contact and disclaimer has one home; elsewhere there is a link. | Removes the 7 ways to the KLIA board on one page, the contacts on 6 pages, the lounges listed 4 times, the same transit cards on 2 pages, 5 links to About this prototype on the home page. | Fewer repeats leave the real choices visible. | Each removed copy names where the original lives (section 4). |
| P5 | **Answer first, reference later** | A detail page opens with its answer (the board, the plan, the fare, the price table, the list). Long reference sits in closed disclosures. | Visible length drops (Map 8,791 → about 2,800 px; Facilities 12,712 → about 2,400 px). | The first screen of a detail page shows the answer, not a photo band. | Collapsed content stays in the server HTML, findable by search engines and by find-in-page. |
| P6 | **Honest without chatter** | Concept banner, trademark credit, Demo tag on each simulated surface (once per surface), Estimated and Suggestion tags; one Sources disclosure per page; one About page for provenance. | About 211 "N sources" toggles, 26 legends, 24 corporate disclaimer cards, the footer card and most of the 33 + 90 "Not published" lines go. | Small print no longer competes with choices on first screens. | Every source is still listed; every gap is still on About this prototype. |
| P7 | **Show only what exists** | A section gets a tile only where it has airport-specific content. Missing ones are named once ("Not yet at Penang: Shops and food"). | Pangkor loses 8 dashed tabs, 4 coming-soon tiles and 1,094 px; coming-soon pages fall from 5,310 to about 1,400 px. | No tile or menu item leads to an empty page. | Coming-soon URLs keep working and say where the section is ready. |
| P8 | **Phone first, Malay first** | Every layout is drawn at 390 px in Malay and then widened. The 4 group labels are short in both languages. | One layout instead of phone and desktop variants that show different amounts (corporate about is longer on desktop today). | The desktop navigation fits down to about 1,000 px in Malay (today it folds below 1,344 px). | Both languages carry the same structure and keys. |

---

## 2. The site tree

### 2.1 The four groups

| Group | English (nav / heading) | Malay (nav / heading, draft) | What it holds |
|---|---|---|---|
| 1 | Flights | Penerbangan | The boards, finding a flight, saved flights |
| 2 | Airport | Lapangan terbang | Everything inside and around the chosen airport: overview, map, facilities, shops and food, lounges, transit, transport, parking. Also "All 39 airports" |
| 3 | Travel guides | Panduan / Panduan perjalanan | The 11 guides and "Changing planes at KLIA". Renamed from "Plan your journey" to end the clash with "My journey" ("Rancang perjalanan" against "Perjalanan" in Malay) |
| 4 | Help | Bantuan | Help centre and its topics, travel notices, assistance, contact, the concierge, display settings |
| — | More from Malaysia Airports | Lagi daripada Malaysia Airports | The 10 corporate pages and About this prototype (a row under the four groups, and a footer column) |
| — | The airport pill | Pilih lapangan terbang / "KUL T1" | Choose an airport (navigates there); once chosen, that airport's sections, terminal switch and "Change airport" |

Width check, Malay first: "Penerbangan · Lapangan terbang · Panduan · Bantuan" is 41 characters at 14 px weight 500, about 400 px with gaps. With the logo (130 px) and the tools (pill about 210 px, two 44 px icons) the header needs about 900 px. It fits at 1,024 px in both languages, so the menu button is needed only below 1,024 px, against 1,344 px in Malay today.

### 2.2 Every destination, its depth and how it is reached

Depth 0 is the home page. Depth 1 is reached directly from a global surface (menu panel, phone Menu, bottom bar, pill, footer). Depth 2 is reached from a depth-1 index. Depth 3 is a detail inside a detail. "{a}" is an airport code; "with airport" means an airport is chosen.

```
/                                        Home                                    depth 0
│
├─ FLIGHTS
│  ├─ /{a}/flights                       Board (Departures | Arrivals)          1 with airport (bottom bar, menu); 2 without
│  │   └─ /{a}/flights/{flightId}        Flight detail                          2 (board row, home preview row: 1)
│  ├─ /flights                           Flights at 21 airports (picker)        1 (menu, footer); bottom bar when no airport
│  ├─ home hero field                    Find a flight (departures + arrivals)  0
│  └─ /journey                           My journey (saved flights, parking)    1 (bottom bar, header icon, menu, footer)
│
├─ AIRPORT  (the chosen airport; without one, items go to the national pickers)
│  ├─ /{a}                               Airport index (hub)                    1 (pill after choosing, menu, footer)
│  ├─ /{a}/map                           Terminal map                           1 via pill or menu; 2 via the index
│  ├─ /{a}/facilities                    Facilities                             same
│  ├─ /{a}/shop-dine                     Shops and food (logo wall)             same
│  │   └─ /{a}/shop-dine/{outlet}        Outlet                                 2 or 3
│  ├─ /{a}/lounges                       Lounges                                same
│  ├─ /{a}/transit                       Transit (connection planner)           same
│  ├─ /{a}/transport                     Transport                              same
│  ├─ /{a}/parking                       Parking                                same
│  ├─ /map /facilities /shop-dine        National pickers: "Choose an airport"  1 (menu items when no airport is chosen,
│  │  /lounges /transport /parking       (one screen each)                         home tiles, footer)
│  ├─ /{a}/{section} not ready           Short coming-soon page                 direct URL, search; never a tile or menu item
│  └─ /airports                          All 39 airports                        1 (pill "All 39 airports", menu, home, footer)
│
├─ TRAVEL GUIDES
│  ├─ /guides                            Travel guides index (12 tiles)         1 (menu, home tile, footer)
│  └─ /guides/{topic}  x 11              first-time, departing, check-in,       1 (each named in the menu and footer)
│                                        security, baggage, immigration-customs,
│                                        arriving, families, reduced-mobility,
│                                        neurodivergent, older-travellers
│     (12th tile "Changing planes at KLIA" → /kul/transit)
│
├─ HELP
│  ├─ /help                              Help centre index (9 tiles + search)   1 (menu, home tile, footer)
│  ├─ /help/{topic}  x 7                 flights, baggage, lost-property,       1 (named in the menu and footer)
│  │                                     terminals, parking-transport,
│  │                                     feedback, scams
│  ├─ /help/contact                      Contact Malaysia Airports (merged)     1 (menu, footer, every "Contact" link)
│  ├─ /notices                           Travel notices                         1 (alert strip, menu, home tile, footer)
│  ├─ /accessibility                     Assistance and accessibility           1 (menu, footer)
│  ├─ /concierge                         Ask the concierge                      1 (menu, search palette, footer)
│  ├─ /search                            Search results                         palette "See all results"; footer
│  └─ /offline                           Offline access                         footer (first link it has ever had)
│
├─ MORE FROM MALAYSIA AIRPORTS
│  ├─ /corporate                         Corporate index (9 tiles)              1 (menu row, footer)
│  ├─ /corporate/{about, leadership,     9 sections                             1 via footer; 2 via corporate index
│  │   network, business, sustainability,                                         or the sticky corporate "Sections"
│  │   careers, news, governance}
│  │   + "Contact" → /help/contact#company
│  └─ /corporate/news/{slug}  x 14       News article                           3 (media centre list, corporate index)
│
└─ ABOUT THIS SITE  (footer column; banner for the first)
   ├─ /about-this-prototype              The one provenance page                1 (concept banner, footer, every Sources disclosure)
   ├─ /accessibility/statement           Accessibility statement (NEW route)    1 (footer)
   ├─ /privacy   /terms   /credits       Legal and credits                      1 (footer)
   └─ /design-system                     Internal specimen page                 one link from About this prototype; noindex kept
```

URL changes (all old addresses keep working with a 308 redirect):

| Old URL | Goes to | Why |
|---|---|---|
| `/help/about-this-site` | `/about-this-prototype` | A one-question topic that repeats the About page |
| `/help/privacy` | `/privacy` | A three-question topic that repeats the privacy page |
| `/help/accessibility` | `/accessibility` | Its two questions fold into the Assistance page |
| `/corporate/contact` | `/help/contact#company` | One contact page for the site (audit 3, 2.3) |
| `/airports/not-published` | unchanged (already a 308) | Legacy URL |
| New: `/accessibility/statement` | — | The formal statement leaves the passenger page (audit 3, AC7) |

All other routes, feeds and JSON endpoints stay as they are. The 7 national section pages stay as separate URLs, each one screen long, so each menu item has a named landing page when no airport is chosen (section 3.5 explains why I do not merge them).

### 2.3 Which surface reaches what

| Destination | Desktop index panel | Phone Menu | Airport pill sheet | Phone bottom bar | Home tiles | Footer |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Board, Departures, Arrivals | yes | yes | yes (Flights) | Flights | Flights | yes |
| Flights at 21 airports | yes | yes | — | Flights (no airport) | — | yes |
| My journey | yes | yes | — | Journey | — | yes |
| Airport index | yes (Overview) | yes | yes (Overview) | — | — | yes |
| Terminal map, Facilities, Shops and food, Lounges, Transit, Transport, Parking | yes, each by name | yes | yes | — | yes | yes |
| All 39 airports | yes | yes | yes (Change airport) | — | Airports | yes |
| Travel guides and all 11 guides | yes, each by name | yes | — | — | Travel guides | yes |
| Help centre and 7 topics | yes, each by name | yes | — | — | Help | yes |
| Travel notices | yes | yes | yes (Notices) | — | Travel notices | yes |
| Assistance, Contact, Concierge, Display settings | yes | yes | — | — | — | yes |
| Search | header icon | — | — | Search | — | yes |
| Offline access | — | — | — | — | — | yes |
| Corporate index and 9 sections | row (5 named, plus About this prototype) | "More from" list (all 10) | — | — | — | yes (all 10) |
| About this prototype | row | "More from" list | — | — | — | yes (+ banner) |
| Privacy, Terms, Statement, Credits | — | — | — | — | — | yes |

WCAG 2.4.5 (multiple ways) is met for every page: the menu, the footer and search.

### 2.4 Taps from the home page

Counted from a fresh home page. "Tap" includes opening a menu or sheet. No step needs more than a screen of scrolling.

| Kind of content | Phone, airport chosen | Phone, no airport | Desktop (click) | Today, phone (audits) |
|---|---|---|---|---|
| The chosen airport's board | **1** (bottom bar Flights) | 2 (Flights → airport) | 1–2 | 1–2 plus a scroll |
| A flight's detail | 1 (home preview row) or 2 | 1 or 3 | 1–2 | 1 plus a scroll |
| Airport index | 2 (pill → Overview) | 2 (pill → airport; choosing navigates) | 2 | 3 |
| Any airport section (map, parking, lounges...) | **2** (pill → section) | 3 (pill → airport → tile); or home tile → picker → airport | 2 (group → item) | 3, with 1.3 to 1.6 screens of scrolling |
| An outlet | 3 plus typing (pill → Shops and food → search) | 4 | 3 | 4–5, or about 12,000 px of scrolling |
| A help topic | 3 (Menu → Help → topic); 2 via the home Help tile | same | 2 | 3 plus 2 to 5 screens |
| A travel guide | 3 (Menu → Travel guides → guide) | same | 2 | 3 plus 1 to 3 screens |
| Travel notices | 1 (alert strip Details) or 3 | same | 1–2 | 1–2 |
| Contact, Assistance, Concierge | 3 (Menu → Help → item) | same | 2 | 2–3 |
| A corporate section | 3 (Menu → More from Malaysia Airports → section) | same | 2 | 4 plus a scroll |
| A news article | **4** (Menu → More → Media centre → article) | same | 3 | 5 plus up to 10 screens |
| About this prototype | 1 (banner) | same | 1 | 1 |
| Privacy, Terms, Statement, Credits | 2 (footer row → link) after the scroll to the footer | same | 1 after the scroll | 1 after a 1,818 px footer |
| Offline access | 2 (footer Help row → link) | same | 1 after the scroll | unreachable |

**Maximum: 4 taps on the phone and 3 clicks on the desktop for any page.** Every section of the chosen airport is 2 taps from any page on the phone.

---
## 3. Page by page

Conventions for the wireframes: `[ ]` a tile or button, `›` a link, `▾` opens something, `⌕` search, `⌑` My journey, `‖` Pause, `(Demo)` the demo tag, `(Est.)` the Estimated tag. Phone drawings are 390 px wide, desktop drawings 1,440 px scaled down. Heights are estimates. **First-screen choices** count each distinct link, button or field visible at scroll 0, with the auditors' rules (the phone bottom bar included, the hidden skip link excluded).

### 3.0 Five shared parts

Every page in the proposal is built from these. Most already exist in the code.

**1. The index tile** (new, from the phone Sections panel and the round-14 equal boxes)

```
┌─────────────────────────┐     phone: 2 columns, gap 12, tile about 171 x 112
│ ▦                       │     desktop: 4 columns from 1,024 px (3 from 768; 3 also when the count is 6 or 9, so no tile sits alone), tile about 300 x 132
│ Parking                 │     icon 20 px, line icon set already in use (aria-hidden)
│ 4 car parks · long stay │     title: type-title-sm (17/600), ink, up to 2 lines reserved
│ at most RM 32 a day Est.│     value: type-body-sm (14/400), secondary, 2 lines reserved (lh units)
└─────────────────────────┘     the whole tile is one link; background surface-2, radius as cards
```

- Equal size: `grid-auto-rows: 1fr`, title and value slots reserved in `lh` (round-14 proportion rule P-2). Text is never clamped; if a Malay title needs a third line, the whole row grows (rule P-3).
- **The value line answers.** It comes only from the content modules: an official fact (no tag), an estimate (the existing Estimated tag in its short form, written "(Estimate)" in this document, at the end), or a simulated value (the Demo tag, short form, at the end). It never says "with their sources", "Rates and where to find them" or other descriptions of the page.
- No live value is invented. The site has no train feed, so there is no "Next train 6 min". Clock-dependent values (the next departure) render a static line in the server HTML ("Departures and arrivals") and a client leaf replaces it after hydration in the same reserved slot ("Next: 22:30 to London"), with the Demo tag present in both states. This respects the static-shell rule (no clock in server render) and cannot shift the layout.
- Accessible name: title and value are both inside the link, so a screen reader hears "Parking, 4 car parks, long stay at most RM 32 a day, estimate". Target at least 112 × 171 px.
- Forced colours and high contrast: a 1 px border, because the tile is otherwise carried by its background.

**2. The "Sources and dates" disclosure** (one per detail page, replaces 211 source toggles, 26 legends and about 60 dates)

```
▸ Sources and dates (12)                       closed by default, at the end of the page
  ─ opened ─────────────────────────────────
  Everything on this page is official unless marked Estimate, Suggestion or Demo.
  What the labels mean ›                       → /about-this-prototype#labels
  What we have not checked at KLIA ›           → /about-this-prototype#gaps-kul
  Getting to the city
    1. KLIA Ekspres fares · ERL · read 5 Dec 2026 ↗
    2. ...
  Between the terminals
    ...
```

Facts keep their inline tag when they are not official. Sources are grouped by the page's own headings, so a reader can still trace a fact. A date that changes the meaning of a fact stays beside the fact ("RM 55 until 31 Dec 2026"); all other "As of" dates move into this list.

**3. The back link.** Depth-2 and deeper pages show one back link above the h1 ("‹ KLIA", "‹ Help", "‹ Travel guides", "‹ Media centre"), on phone and desktop alike. Desktop breadcrumbs go (they repeat the back link and the logo); breadcrumb structured data stays in the page's JSON-LD.

**4. Reference rows.** Long lists open per row: native `<details>` with a 17 px summary and a count ("Prayer rooms · 5 places"). Content stays in the server HTML.

**5. The sheet.** Phone overlays (Menu, airport sheet, search, estimate, "Where I parked") are bottom sheets from the existing dialog primitive, with a drag handle, a close button, focus trapped inside, Escape and the back gesture closing them. On the desktop the same content opens as a panel under the header (Menu) or a popover (pill).

### 3.1 The shell

#### 3.1.1 Alert strip, concept banner, header (every page)

```
Phone 390
┌──────────────────────────────────────┐
│ ⬣ Alert  Example only  (Demo) Details›│  44  alert strip, scrolls away (one line; a real alert wraps freely)
│ Concept prototype, not official    › │  32  concept banner, scrolls away (text unchanged)
│ [MALAYSIA AIRPORTS]     [◎ KUL T1 ▾] │  52  header, sticky: logo, airport pill
│                                      │
│                page                  │
│                                      │
│  ⌂      ✈       (⌕)      ⌑       ≡   │  59  bottom bar, fixed: Home Flights Search Journey Menu
│ Home  Flights  Search  Journey  Menu │
└──────────────────────────────────────┘

Desktop 1440
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ ⬣ Alert  Example only: a critical disruption would be announced here.  (Demo)  Details ›       │ 44
│ Concept prototype, not an official Malaysia Airports website ›                       EN | BM   │ 32
│ [MALAYSIA AIRPORTS]   Flights   Airport   Travel guides   Help         [◎ KUL T1 ▾]   ⌕   ⌑    │ 56 sticky
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Alert strip.** Same component, same server render, same place (round 14, A-4), not dismissible. Change: the demonstration alert gets a short text for screens under 48 rem, "Example only" / "Contoh sahaja", so the demo is one line (44 px) on the phone. The long text stays on wider screens and on the notices page. This short text is a property of the demo alert only (`stripTextShort` on `DEMO_ALERTS`); a real critical alert is never shortened and still wraps. "Alert", "Example only" and the Demo tag together keep it unmistakable. Owner option (decision D-3, section 6.5): show the demo only on the home page and the notices page.
- **Concept banner.** Text and link unchanged (round-14 must-keep). On the desktop it now carries only the language switch at the right. Assistance and Display settings move to the Help group, the corporate link to "More from Malaysia Airports".
- **Header.** Logo; 4 group buttons (desktop, from 1,024 px); the airport pill; search (`⌕`, Ctrl K); My journey (`⌑`, with the gold count badge). The concierge sparkle button goes: the concierge is in the Help group, first in the search palette and at `/concierge` (decision D-5 if the owner wants it back in the header).
- **Chrome on the first screen:** phone 44 + 32 + 52 + 59 = 187 px (22 %), and the same on airport pages, which lose the 56 px band (today 261 px, 31 %). Desktop 44 + 32 + 56 = 132 px (15 %); airport section pages today stack 247 px.
- **First-screen choices from the shell:** phone 8 (Details, banner, logo, pill, Flights, Search, Journey, Menu; the bar's Home equals the logo). Desktop 11 (Details, banner, BM, logo, 4 groups, pill, search, My journey). Today: 8 and 17 to 18.

#### 3.1.2 The menu, open (desktop): one panel, the whole site

Hovering a group word (after 150 ms) or clicking it opens one full-width panel under the header. Every group word opens the same panel; the group you pointed at is shown in ink and receives focus, the others in secondary ink. Moving between the words does not redraw the panel.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ [MALAYSIA AIRPORTS]   Flights   Airport   Travel guides   Help         [◎ KUL T1 ▾]   ⌕   ⌑    │
├──────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                              │
│  Flights                 Airport · KLIA Terminal 1   Travel guides             Help          │ 14/600
│                                                                                              │
│  Departures              Overview                    First time flying         Help centre   │ 17/400
│  Arrivals                Terminal map                Departing                 Flights and delays
│  Find a flight           Facilities                  Check-in and bag drop     Baggage       │
│  My journey              Shops and food              Security screening        Lost property │
│  Flights at all          Lounges                     Baggage                   Scam alerts   │
│  21 airports             Transit                     Immigration and customs   Feedback and  │
│                          Transport                   Arriving                  complaints    │
│                          Parking                     Families                  Travel notices│
│                                                      Reduced mobility          Assistance and│
│                          Change airport ›            Hidden disabilities       accessibility │
│                          All 39 airports ›           Older travellers          Contact       │
│                                                      Changing planes at KLIA   Ask the concierge
│                                                                                Display settings
│  ──────────────────────────────────────────────────────────────────────────────────────────  │
│  More from Malaysia Airports   Corporate  ·  Our airports  ·  Media centre  ·  Careers  ·     │ 14
│                                Business with us  ·  About this prototype                     │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
   panel about 560 px tall; page behind dimmed by a 20 % scrim; closes on Escape, pointer leave
   (300 ms grace), click outside, or choosing a link
```

- About 45 destinations, every one by name, in one view: the owner's "glance of all the sections first".
- Airport column: with no airport chosen its heading reads "Airport · Choose an airport ›" and the items lead to the national pickers (section 3.5). Sections not ready at the chosen airport are left out, and one line under the column says so ("Not yet at Penang: Shops and food").
- Help column: 5 of the 7 topics by name; the other two (Terminals, Parking and transport) are on the Help centre's first screen and in the footer.
- **Phone first-screen choices: n/a. Desktop with the panel open: about 56.** That is the point of this one panel, and it is a deliberate, single, quiet group.
- Malay: the longest items ("Imigresen dan kastam", "Ruang menunggu (lounge)") fit a 300 px column at 17 px on one or two lines. Below 1,024 px the panel becomes the phone Menu.

#### 3.1.3 The menu, open (phone): two short screens

```
Level 1 (one screen, about 780 px)          Level 2: "Airport" (one screen)
┌──────────────────────────────────────┐    ┌──────────────────────────────────────┐
│ [MALAYSIA AIRPORTS]              (×) │    │ ‹ Menu                           (×) │
│ ┌──────────────────────────────────┐ │    │ Airport                              │ display-sm 24
│ │ ◎  KLIA Terminal 1            ›  │ │    │ KLIA Terminal 1 · Change ›           │ 14
│ └──────────────────────────────────┘ │    │                                      │
│ Flights                            › │    │ Overview                             │ 17/600, rows 52
│ Departures, arrivals, saved flights  │    │ Terminal map                         │
│ Airport                            › │    │ Facilities                           │
│ Map, facilities, shops, lounges,     │    │ Shops and food                       │
│ transit, transport, parking          │    │ Lounges                              │
│ Travel guides                      › │    │ Transit                              │
│ Departing, security, arriving, more  │    │ Transport                            │
│ Help                               › │    │ Parking                              │
│ Notices, assistance, contact, ask    │    │ ──────────────────────────────────── │
│ ──────────────────────────────────── │    │ All 39 airports ›                    │
│ More from Malaysia Airports        › │    └──────────────────────────────────────┘
│ Display settings                   › │
│ English | Bahasa Malaysia            │      group titles 28/600 (Apple's mobile menu), preview
│ ☏ Call Malaysia Airports             │      lines 14 secondary; level 2 slides in (240 ms, x only;
│   +60 3 8777 0000 · group line       │      instant with reduced motion), focus to its heading
└──────────────────────────────────────┘
```

- Level 1: **10 controls, all on one screen** (close, airport row, 4 groups, More, Display settings, the language other than the current one, Call). Today the sheet is 1,525 px with 28 controls, and it names none of Terminal map, Facilities, Lounges, Parking or Transit.
- Level 2 lists: Flights 5; Airport 8 and "All 39 airports"; Travel guides 12; Help: "Help centre" with its 7 topics listed under it in 14 px, then Travel notices, Assistance and accessibility, Contact, Ask the concierge; More from Malaysia Airports 11 (the corporate overview, its 9 sections and About this prototype). Each fits one screen.
- Display settings opens the existing display panel (theme, text size, contrast, motion, reset) instead of 8 toggles inline in the menu.

#### 3.1.4 The airport pill and its sheet

| State | Pill reads | Tapping it | After a choice |
|---|---|---|---|
| No airport chosen | "◎ Choose airport" (gold edge, as today) | Opens the chooser: search, Main airports 7, Domestic 16, "Show 17 STOLports" (collapsed), "All 39 airports ›" pinned | **Goes to that airport's index** (today the header chooser stays on the page; the national pages' chooser navigates. One behaviour now) |
| Airport chosen | "KUL T1 ▾" (Malay "KUL T1 ▾") | Opens the airport sheet below | Choosing a section goes there; "Change airport" swaps the sheet to the chooser |

```
Airport sheet, phone (about 560 px)          Desktop: the same content as a popover under the pill, 420 px wide
┌──────────────────────────────────────┐
│ KLIA Terminal 1                  (×) │
│ Terminal  [ All ] [ T1 ] [ T2 ]      │   the terminal switch moves here from the hub hero and the band
│ [⌂ Overview     ] [✈ Flights       ] │
│ [▦ Terminal map ] [◎ Facilities    ] │   today's Sections panel, generalised: 2 columns, icons,
│ [$ Shops and food][u Lounges       ] │   44 px rows, the current page marked
│ [⇄ Transit      ] [= Transport     ] │
│ [P Parking      ] [! Notices       ] │
│ Not yet here: —                      │   (Penang: "Not yet here: Shops and food")
│ Change airport ›   All 39 airports › │
└──────────────────────────────────────┘
```

- The pill's accessible name changes with its state: "Choose an airport" / "KLIA Terminal 1: sections and change airport".
- This sheet replaces the airport band (56 px), the 9 section tabs (49 to 57 px), the phone "Sections" button and the hub's terminal switch. It is available on every page of the site, including the hub and the flight detail, which have no section navigation today.

#### 3.1.5 Search palette, concierge panel, display panel

- **Search palette.** Keep. Field placeholder "Search the site" (the home hero field says "Flight number, city or airline", so the two no longer look like the same box). Empty state: 6 quick links, "Ask the concierge" first, then Flights, Terminal map, Transport, Parking, Travel notices. The footnote "Flights are demonstration data" shows under results only when flight results are listed. First screen of the palette: 8 choices (today 10).
- **Concierge panel.** Keep. 4 suggested questions (today 6), one privacy line ("Nothing you type is stored. Privacy ›"), "Open full page". 7 choices (today 12).
- **Display panel.** Unchanged; opened from the Help group, the phone Menu's "Display settings" row and the footer.

#### 3.1.6 Phone bottom bar

Unchanged: Home, Flights, Search (raised), Journey, Menu. Flights follows the chosen airport. The auditors called it the clearest navigation on the site; the pill takes over the "airport" job, so Home stays.

#### 3.1.7 The footer: the complete directory

```
Phone, folded (about 650 px)                 Phone, one row open
┌──────────────────────────────────────┐    ┌──────────────────────────────────────┐
│ Flights                            + │    │ Airport                            − │
│ Airport                            + │    │   Overview · Terminal map            │
│ Travel guides                      + │    │   Facilities · Shops and food        │
│ Help                               + │    │   Lounges · Transit                  │
│ Airports                           + │    │   Transport · Parking                │
│ Malaysia Airports                  + │    │ Travel guides                      + │
│ About this site                    + │    │ ...                                  │
│ ──────────────────────────────────── │    └──────────────────────────────────────┘
│ Call Malaysia Airports +60 3 8777 0000 (group line) · Email info@...               │
│ An independent concept prototype. Not an official Malaysia Airports website and    │
│ not connected to airport systems. The Malaysia Airports name and logo are          │
│ trademarks of Malaysia Airports Holdings Berhad ... Airline and shop logos are     │
│ trademarks of their owners, shown only to identify them.                           │
│ English | Bahasa Malaysia                                 Back to top ↑            │
└──────────────────────────────────────┘

Desktop (about 560 px): 5 columns, every link visible
 Flights              Airport            Travel guides            Help                    Malaysia Airports
 Departures           Overview           All travel guides        Help centre             Corporate overview
 Arrivals             Terminal map       First time flying        Flights and delays      About
 Flights at all       Facilities         Departing                Baggage                 Leadership
 21 airports          Shops and food     Check-in and bag drop    Lost property           Our airports
 My journey           Lounges            Security screening       Terminals               Business with us
                      Transit            Baggage                  Parking and transport   Sustainability
 Airports             Transport          Immigration and customs  Feedback and complaints Careers
 All 39 airports      Parking            Arriving                 Scam alerts             Media centre
 KLIA Terminal 1                         Families                 Travel notices          Governance
 KLIA Terminal 2                         Reduced mobility         Assistance              Contact
 Penang                                  Hidden disabilities      Contact
 Kota Kinabalu                           Older travellers         Ask the concierge       About this site
 Kuching                                 Changing planes at KLIA  Search                  About this prototype
 Langkawi                                                         Offline access          Privacy · Terms
 Subang                                                           Display settings        Accessibility statement
                                                                                          Photo credits
 ── call line · legal line with the trademark credit · English | Bahasa Malaysia · Back to top ──
```

- Every page type of the site is linked here, which the footer does not do today (it lacks every airport section and 7 of the 10 corporate pages).
- Removed: the tagline, the footer logo, the "What this prototype is" card, the second links to About this prototype and to `/accessibility`, the Design system link, the 12 px note under the contacts.
- Airport column links follow the chosen airport (KLIA when none is chosen, matching the default the auditors proposed); "Overview" leads to the chosen airport's index.

### 3.2 Home

One idea per screen: find your flight; see everything; what is leaving now; the network. Then the directory.

```
Phone 390                                       Desktop 1440
┌──────────────────────────────────────┐        ┌──────────────────────────────────────────────────────────────┐
│ alert · banner · header       (128)  │        │ alert · banner · header                               (132)  │
├──────────────────────────────────────┤        ├──────────────────────────────────────────────────────────────┤
│ [video, aerial; ‖ Pause]             │ 1      │ [full-bleed video; ‖ Pause]                                  │ 1
│                                      │        │                                                              │
│ Your flight,                         │ 40/600 │     Your flight, your airport.                       80/600  │
│ your airport.                        │        │     Find a flight, then everything you need at       21      │
│ Find a flight, then everything you   │ 19     │     39 airports.                                             │
│ need at 39 airports.                 │        │     ┌──────────────────────────────────────────────┐         │
│ ┌──────────────────────────────────┐ │        │     │ ⌕ Flight number, city or airline   [Find  →] │         │
│ │ ⌕ Flight number, city or airline→│ │ 56     │     └──────────────────────────────────────────────┘         │
│ └──────────────────────────────────┘ │        │                                                              │
│ Everything at Malaysia Airports  ⌄   │ peek   │                                         Everything ⌄         │
├──────────────────────────────────────┤ fold   ├──────────────────────────────────────────────────────────────┤ fold
│ Everything at Malaysia Airports      │ 2      │ Everything at Malaysia Airports                              │ 2
│ [✈ Flights      ] [▦ Terminal maps ] │        │ [Flights      ] [Terminal maps] [Facilities   ] [Shops and   │
│ [◎ Facilities   ] [$ Shops and food] │        │                                                 food        ]│
│ [u Lounges      ] [⇄ Transit       ] │        │ [Lounges      ] [Transit      ] [Transport    ] [Parking     ]│
│ [= Transport    ] [P Parking       ] │        │ [Travel guides] [Help         ] [Travel notices] [Airports   ]│
│ [B Travel guides] [? Help          ] │        │                                                              │
│ [! Travel notices] [◎ Airports     ] │        │                                                              │
├──────────────────────────────────────┤        ├──────────────────────────────────────────────────────────────┤
│ Departing next                       │ 3      │ Departing next                    Demo · Simulated, not live.│ 3
│ Demo · Simulated, not live. About ›  │        │                                                    About ›   │
│ 22:30 [MH] London       MH 2072  Bdg │        │ 22:30 [MH]  London        MH 2072   T1  C14   Boarding       │
│ 22:45 [AK] Penang       AK 6125  Sch │        │ 22:45 [AK]  Penang        AK 6125   T2  P4    Scheduled      │
│ 23:05 [OD] Kota Kinabalu ...         │        │ ... 5 rows, 64 px, logos on white plates (round 14)          │
│ ... 5 rows, 92 px                    │        │                                          All flights ›       │
│ All flights ›                        │        ├──────────────────────────────────────────────────────────────┤
├──────────────────────────────────────┤        │ 39 airports. One network.                                    │ 4
│ 39 airports. One network.            │ 4      │ [photo KLIA] [photo Penang] [photo Kota Kinabalu] [Kuching]  │
│ [photo KLIA      ] [photo Penang    ]│        │ Flights and   Flights and   Flights and          Flights and │
│ [photo Kota Kinab] [photo Kuching   ]│        │ full guide    full guide    full guide           transit     │
│ All 39 airports ›                    │        │                                      All 39 airports ›       │
├──────────────────────────────────────┤        ├──────────────────────────────────────────────────────────────┤
│ footer, folded               (650)   │        │ footer directory                                    (560)    │
└──────────────────────────────────────┘        └──────────────────────────────────────────────────────────────┘
```

| # | Block | What it says | Phone | Desktop |
|---|---|---|---|---|
| 1 | Hero | Video (Pause), h1 "Your flight, your airport." / "Penerbangan anda, lapangan terbang anda." (draft copy), one line, **one** field that finds departures and arrivals together (results list both, Departures first; the "Search arrivals instead" toggle goes). No eyebrow, no "Departing now" card, no tiles, no visible credit (credits page). The next heading peeks at the bottom so the page invites a scroll. | about 615 px: fills the first screen | about 770 px: fills the first screen |
| 2 | Everything (the index) | 12 equal tiles, every section of the site. Values without an airport chosen: Flights "21 airports, today and tomorrow (Demo)"; Terminal maps "KLIA and Penang"; Facilities "Prayer rooms, baby care, ATMs and more"; Shops and food "214 at KLIA"; Lounges "KLIA, Penang, Kota Kinabalu"; Transit "Check a connection at KLIA"; Transport "KLIA to KL Sentral in 28 min"; Parking "KLIA, Penang, Kota Kinabalu"; Travel guides "11 guides, door to gate"; Help "Delays, baggage, lost property"; Travel notices "Advisories by airport"; Airports "39 in Malaysia". With an airport chosen the heading becomes "Everything at KLIA" and the airport tiles take that airport's values and links (3.3). | 6 rows, about 900 px | 3 rows, about 750 px |
| 3 | Departing next | The one flight preview on the site. 5 rows with airline logos, **one** demo line with its About link, "All flights ›". No lead, no date and refresh line ("Updated 22:03" sits in the demo line's row on desktop), no second Demo badge, no save buttons (saving is on the board and the detail). | about 740 px | about 640 px |
| 4 | 39 airports | 4 equal photo tiles (the 3:2 photos already licensed), each with a one-line value ("Flights and full guide", "Flights and transit"), "All 39 airports ›". No stats panel, no maps, no KLIA T1 / T2 / Subang group. | about 550 px | about 600 px |
| — | Footer | 3.1.7 | about 650 px | about 560 px |
| | **Total** | | **about 3,600 px (4.3 screens), today 10,422** | **about 3,450 px, today 7,177** |

**First-screen choices: phone 11** (shell 8 + Pause, field, submit), **desktop 14** (shell 11 + Pause, field, Find). Today 21 and 28, in 5 to 6 groups; now 2 groups (the shell and one search).

Removed from the home page, with their new homes in section 4.2: the four "what are you doing today" tabs, the notice card, the "Getting to the airport" and "Terminal guidance" cards, "Services at KLIA now", the "Departing now" card, Discover's second card group, stats and maps, the journey section with its legend and sample timeline, the concierge section, the shop-and-dine section.

### 3.3 The airport index (hub)

Tile values in this section are illustrative wording taken from today's pages (the KLIA Ekspres fare, the car-park estimates, the counts). The build takes each value, and its tag when it is not official, from the content modules, so the tiles can never say more than the detail page does.

#### 3.3.1 KLIA

```
Phone 390                                       Desktop 1440
┌──────────────────────────────────────┐        ┌──────────────────────────────────────────────────────────────┐
│ alert · banner · header [KUL T1 ▾]   │        │ alert · banner · header                     [KUL T1 ▾]       │
├──────────────────────────────────────┤        ├──────────────────────────────────────────────────────────────┤
│ [still photo band, 140]              │        │ [still photo band, 280: the video's poster frame]            │
│ KLIA                                 │ 34/600 │  Kuala Lumpur International Airport                  48/600  │
│ Kuala Lumpur International Airport   │ 17     │  KLIA · Sepang, Selangor · Airport time 23:10                │
│ Airport time 23:10                   │ 14     │                                                              │
│ (status line only when a notice is   │        │                                                              │
│  in effect today)                    │        │                                                              │
│ Everything at KLIA                   │ 24/600 │  Everything at KLIA                                          │
│ [✈ Flights      ] [▦ Terminal map  ] │        │ [Flights           ] [Terminal map      ] [Facilities      ] │
│ Next: 22:30 to    Terminal 1 and 2,  │        │  Next: 22:30 to       Terminal 1 and 2,    Prayer rooms,     │
│ London (Demo)     every level        │        │  London (Demo)        every level          baby care, ATMs   │
│ [◎ Facilities   ] [$ Shops and food] │        │ [Shops and food    ] [Lounges           ] [Transit         ] │
│ [u Lounges      ] [⇄ Transit       ] │ fold   │ [Transport         ] [Parking           ] [Travel notices  ] │
│ [= Transport    ] [P Parking       ] │        │ ▸ About KLIA: codes, location, contacts                      │ fold
│ [! Travel notices]                   │        ├──────────────────────────────────────────────────────────────┤
│ ▸ About KLIA: codes, location,       │        │ footer                                                       │
│   contacts                           │        └──────────────────────────────────────────────────────────────┘
│ footer, folded                       │
└──────────────────────────────────────┘
```

| # | Block | What it says |
|---|---|---|
| 1 | Hero | A still photo (the video's poster frame; no video and no Pause on the hub), h1, place, airport time. No eyebrow, no terminal switch (it is in the pill sheet), no "All airports" link (pill), no flight field. A status line appears only when a notice is **in effect today**, as one sentence with no provenance clause, e.g. "Aerotrain closed 00:00 to 05:00 tonight. Details ›". Today, with nothing in effect, there is no line. |
| 2 | Everything at KLIA | 9 equal tiles (3 columns on the desktop): **Flights** "Next: 22:30 to London (Demo)" (static before hydration: "Departures and arrivals (Demo)"); **Terminal map** "Terminal 1 and 2, every level"; **Facilities** "Prayer rooms, baby care, ATMs and 13 more kinds"; **Shops and food** "214 shops and restaurants" (one count everywhere; today the site shows both 214 and 208); **Lounges** "Lounges, a hotel and rest areas" (with the count computed from the merged list); **Transit** "Check your connection time"; **Transport** "KL Sentral in 28 min, from RM 55"; **Parking** "4 car parks · long stay at most RM 32 a day (Estimate)"; **Travel notices** "Coming up: KLIA Ekspres fare RM 65 from 1 Jan" (computed at build like today's status line, corrected by the `AlertTimeState` pattern when the date passes). |
| 3 | About KLIA (a closed row under the grid) | Codes (IATA KUL; ICAO WMKK, Estimate), location, airlines ("Malaysia Airlines, ANA, Batik Air Malaysia and 13 more", Estimate), the KLIA Terminal 1 line, live chat, the MYairports app, "All contacts ›" (contact page), and the hub's Sources and dates. |

- Height: about 1,800 px on the phone (today 9,591), about 1,450 px on the desktop (today 5,404).
- **First-screen choices: phone 14** (shell 8 + 6 tiles), **desktop 21** (shell 11 + 9 tiles + the About KLIA row). The extra choices on the desktop are the airport's sections themselves, in one equal grid: exactly the "glance of all the sections" the owner asked for. Today 13 and 34, in 6 groups, with the tabs at y = 1,040 on the phone.

#### 3.3.2 Penang (a small airport with most sections)

Same template. 7 tiles: Flights, Terminal map "3 levels, 10 places", Facilities "13 places", Lounges "2 lounges", Transport "Rapid Penang bus 401E, RM 1.40 to RM 4.70", Parking "Premium: at most RM 76 a day", Travel notices "Expansion works under way"; then the About Penang row and one line: "Not yet at Penang: Shops and food, Transit" (each a link to its short page). Penang's transit page has no Penang facts today (it says "No verified transfer information for Penang yet"), so under P7 it is not a tile. Height about 1,700 px on the phone. First screen 14 / 19.

Kota Kinabalu: 7 tiles (Flights, Facilities, Lounges, Transport "BAS.MY bus to KK Sentral from RM 1.40", Parking "RM 3 an hour, first 3 hours (Estimate)", Transit "Domestic arrivals: immigration check", Travel notices), the About row, and "Not yet at Kota Kinabalu: Terminal map, Shops and food". Kuching keeps its Transit tile for the same reason ("Leaving Sarawak: show ID with your boarding pass"). Langkawi and Subang transit pages have no airport facts, so they are not tiles.

#### 3.3.3 A flights-only airport (for example Ipoh)

Hero, then 2 tiles (Flights, Travel notices), "Not yet at Ipoh: maps, facilities, shops, lounges, transport, parking" as one line, the About Ipoh row (closed). About 1,300 px on the phone. First screen 10 / 13.

#### 3.3.4 A directory-only airport (for example Pangkor)

```
┌──────────────────────────────────────┐
│ alert · banner · header [PKG ▾]      │
│ [still photo band, 140]              │
│ Pangkor Airport                      │
│ STOLport · Pangkor Island, Perak     │
│ PKG · Airport time 23:10             │
│                                      │
│ This prototype has the airport's     │  one honest sentence (today's "Limited information")
│ name, code and location only.        │
│ Official Malaysia Airports website ↗ │
│ ☏ Call Malaysia Airports (group line)│
│ footer                               │
└──────────────────────────────────────┘
```

No tabs (today 8 dashed pills to empty pages), no "0 notices" block, no 4 coming-soon photo tiles (1,094 px), no empty 112 px section (a bug), no unverified key facts. About 1,250 px on the phone (today 5,698). First screen 10 / 13. The pill sheet for Pangkor shows Overview only and "Not yet here: flights, map, facilities, shops, lounges, transport, parking, transit".

### 3.4 Airport sections

#### 3.4.0 The section template

```
Phone 390                                       Desktop 1440
┌──────────────────────────────────────┐        ┌──────────────────────────────────────────────────────────────┐
│ alert · banner · header [KUL T1 ▾]   │        │ alert · banner · header                     [KUL T1 ▾]       │
├──────────────────────────────────────┤        ├──────────────────────────────────────────────────────────────┤
│ ‹ KLIA                               │ 14     │  ‹ KLIA                                                      │
│ Getting to and from KLIA             │ 28/600 │  Getting to and from KLIA                            40/600  │
│ ┌──────────────────────────────────┐ │        │  ┌───────────────────────────┐  ┌──────────────────────────┐ │
│ │ THE ANSWER (board, plan, fare,   │ │        │  │ THE ANSWER                │  │ second column where the  │ │
│ │ price table, list, planner)      │ │        │  │                           │  │ page has one (map list,  │ │
│ └──────────────────────────────────┘ │        │  └───────────────────────────┘  │ planner result)          │ │
│ reference rows (closed)              │        │  reference rows (closed)        └──────────────────────────┘ │
│ ▸ Sources and dates (n)              │        │  ▸ Sources and dates (n)                                     │
│ footer                               │        │  footer                                                      │
└──────────────────────────────────────┘        └──────────────────────────────────────────────────────────────┘
```

Gone from every section page: the airport band and the tabs (the pill does it), the 140 to 220 px photo band and its credit, the eyebrow ("Getting here", "In the terminal", "Shops and lounges"), the "What we have not verified" block (now inside Sources), the legend blocks, per-card "Sources" and "As of" lines. Section names are the same everywhere (menu, pill, tiles, h1): no "At the airport" landing on Facilities.

#### 3.4.1 Flights board `/kul/flights` (kept: the model page)

| Block | Change |
|---|---|
| Back link "‹ KLIA" | New (replaces the band) |
| h1 | Visually hidden on the phone (as today); on the desktop the h1 alone, without the lead |
| Departures / Arrivals | Keep |
| Search + "Filter ▾" | Keep the search. The 4 status chips and the terminal choice go into one Filter button. Pause becomes an icon in the board header |
| Demo line | Keep, one line, "Demo · Simulated, not live. About ›"; stays visible in every scrolled view (round-14 rule) |
| Board header | Date, "Updated 22:00", Earlier. "Refreshes every 30 seconds" goes |
| Rows, board footer, seamless loading | Unchanged (round 14) |

Phone about 4,300 px on load (today 5,602; the board grows as the reader scrolls, by design). **First screen 20 / 30** (today 24 / 41): the rows are links and save buttons, which is the board's job.

#### 3.4.2 Flight detail `/kul/flights/{id}`

```
┌──────────────────────────────────────┐
│ ‹ KLIA flights                       │
│ AirAsia · Departure, 14 Dec          │
│ AK 6336 to Penang                    │ 28/600
│ Be at KLIA Terminal 2 by 05:00 (Est.)│ next step, one sentence
│ See this step ›                      │
│ ┌ Flight status ─── Demo · Simulated ┐│ status card (demo strip kept)
│ │ 07:00 Scheduled · T2 · Gate —      ││
│ │ Boarding 06:30 · Gate closes 06:40 ││
│ │ ▸ Check-in counters and aircraft   ││
│ └────────────────────────────────────┘│
│ [Save flight] [Follow] [More ▾]      │ More: Share, Add to calendar
│ ▸ Personalise these steps            │ My needs, closed
│ Your journey                         │
│ 1 Go to KLIA Terminal 2   (Demo)   ▾ │ next 2 steps open
│ 2 Plan how you get there  (Sugg.)  ▾ │
│ 3 Arrive by 05:00 · 4 Check in ·     │ the rest as one-line titles
│ 5 Security · 6 Gate · ...            │
│ Show all 9 steps ›                   │
│ Delayed or cancelled? Contact AirAsia│ one line
│ What to do ›                         │
│ ▸ Sources and dates (4)              │
└──────────────────────────────────────┘
```

Removed: "AirAsia at KLIA" (it repeats step 1), Fast Track in the next-step card (it stays a step), the "My needs" action button, per-step Official badges. Queue estimates stay in the security step with their Demo tag (they leave the hub). The pill gives this page section navigation for the first time. Phone about 3,400 px (today 6,856; 9,480 for an international boarding flight). First screen 13 / 17 (today 10 / 27).

#### 3.4.3 Terminal map `/kul/map`

```
┌──────────────────────────────────────┐   Desktop: plan on the left (two thirds);
│ ‹ KLIA                               │   on the right a fixed-height places panel
│ Terminal map     [ T1 ] [ T2 ]       │   (scrolls inside itself), instead of a
│ ┌──────────────────────────────────┐ │   9,813 px column that made the page 13,964 px
│ │ Level 5 ▾  ⌕ Gate, prayer room   │ │
│ │ [plan, schematic, not to scale]  │ │   the "Schematic floor plan, not to scale" chip
│ │                     [−][+][◎][Key]│ │   stays on the plan (it is a safety label)
│ └──────────────────────────────────┘ │
│ ▴ List of places · 50 on Level 5     │   phone bottom sheet, as today
│ ▸ Sources and dates (6)              │   "How this plan is drawn" in one sentence +
└──────────────────────────────────────┘   "Official terminal map ↗" inside
```

- The level tabs become one "Level 5 ▾" select on the phone (T1 has 7 levels); the desktop keeps tabs.
- "Published, without a position on the plan" (4,133 px at KLIA, 6,262 px at Penang) becomes a closed group at the end of the list of places, "Not drawn on the plan (13)", with each place's published location in one line.
- The key (239 px) opens from a "Key" button on the plan. Directions open when a place is chosen or "Route here" is tapped.
- Phone about 2,800 px (today 8,791); desktop about 1,600 px (today 13,964); Penang about 2,300 px (today 10,831). First screen about 15 / 21 (today 14 / 29). The map's controls are its content, so the phone count does not fall.

#### 3.4.4 Facilities `/kul/facilities`

```
┌──────────────────────────────────────┐
│ ‹ KLIA                               │
│ Facilities at KLIA                   │
│ Most looked for                      │
│ ▸ Prayer rooms · 5 places            │
│ ▸ Toilets · ask at an information    │   one honest line instead of three "Not published" rows
│   counter                            │
│ ▸ Assistance · 5 places              │
│ ▸ Baby care and nursing · 4 places   │
│ All facilities                       │
│ ▸ ATMs · 10   ▸ Money changers · 18  │   16 kinds as rows (today's calm accordion pattern),
│ ▸ Baggage services · 6  ▸ SIM · 7    │   each opening its places: name, terminal and side,
│ ▸ Showers · 5  ▸ Rest areas · 9 ...  │   location, hours only where known, "Show on map"
│ ▸ Fast Track · book online ↗         │   moved here from the hub
│ Lounges and hotels › (to Lounges)    │
│ ▸ Sources and dates (11)             │
└──────────────────────────────────────┘
```

One list instead of two (22 cards, then 78 places in accordions). Phone about 2,400 px (today 12,712). First screen about 15 / 24 (today 16 / 29).

#### 3.4.5 Transport `/kul/transport`

```
┌──────────────────────────────────────┐
│ ‹ KLIA                               │
│ Getting to and from KLIA             │
│ ┌ To KL Sentral ───────────────────┐ │   the answer card (kept)
│ │ KLIA Ekspres, non-stop · 28 min  │ │
│ │ RM 55 until 31 Dec 2026          │ │
│ │ RM 65 from 1 Jan 2027            │ │
│ └──────────────────────────────────┘ │
│ Taxis: buy a coupon at the counter.  │   the scam rule once (today 3 times)
│ Scam alerts ›                        │
│ To  [ KL Sentral ▾ ]  Sort [Price ▾] │
│ ▸ Train · KLIA Ekspres   RM 55 28min │   options as rows; details (hours, boarding
│ ▸ Taxi (coupon)          RM ..  ..   │   point, payment, accessibility, operator ↗)
│ ▸ Bus                    RM ..  ..   │   inside each row
│ ▸ E-hailing              RM ..  ..   │
│ Between the terminals                │   canonical home (removed from Transit)
│ Changing terminals means leaving the │
│ secure area.                         │
│ ▸ Train T1–T2   ▸ Free shuttle bus   │
│ ▸ Aerotrain to the C gates           │   "Inside the terminal", one row
│ Driving? Parking at KLIA ›           │
│ ▸ Sources and dates (12)             │
└──────────────────────────────────────┘
```

Phone about 2,300 px (today 9,616). First screen 12 / 20 (today 12 / 27). Car rental ("Not published") moves to the gaps list on About this prototype.

#### 3.4.6 Parking `/kul/parking`

```
┌──────────────────────────────────────┐
│ ‹ KLIA                               │
│ Parking at KLIA                      │
│ [Estimate your stay] [Where I parked]│   both open sheets (today 1,742 and 884 px inline)
│ Most a stay can cost (Estimate)      │
│            1 day  3 days 7 days Space│   "Space now" column carries the Demo tag
│ T1 car park  52    156    364  Plenty│
│ LTCP         32     96    224  Plenty│
│ ...                                  │
│ Rates not verified. Check official   │   one note for the table (today one per row,
│ rates ↗                              │   then again in the estimate and each card)
│ ▸ T1 car park: getting to the terminal│  per car park, closed
│ ▸ Long Term Car Park: shuttle ...    │
│ Getting here instead: Transport ›    │
│ ▸ Sources and dates (6)              │
└──────────────────────────────────────┘
```

The estimate sheet shows the figure, one line and the official link; "What our sources say" goes into Sources. "Where I parked" saves to My journey. The car-park cards (3,129 px) fold into the table. Phone about 1,900 px (today 9,732). First screen 12 / 16 (today 13 / 28).

#### 3.4.7 Shops and food `/kul/shop-dine` (the logo wall, kept)

```
┌──────────────────────────────────────┐
│ ‹ KLIA                               │
│ Shops and food at KLIA               │
│ ⌕ Search 214 shops and restaurants   │
│ [ All 214 ][ Shops 120 ][ Dining 94 ]│
│ [Filters ▾]  [A–Z ▾]                 │   terminal, zone, category, open now, sort inside Filters
│ A                                    │
│ [logo][logo]                         │   uniform 3:2 tiles (round 14)
│ [logo][logo] ... first 24 tiles      │
│ Show all 214, A to Z ›               │   a real link (?all=1, server-rendered, works without
│ ▸ Sources and dates                  │   JavaScript); with JavaScript it expands in place
└──────────────────────────────────────┘
```

Removed: "At a glance" (it repeats the filter counts), "What the sources tell us" (1,123 px of coverage figures, moved to About this prototype). Search and filters still cover all 214. Phone about 3,000 px before "Show all" (today 32,109). First screen 16 / 26 (today 14 / 28).

#### 3.4.8 Outlet `/kul/shop-dine/{outlet}`

Back link, h1, one meta line ("Fashion · Terminal 1 · After security · Open until 00:00"), a 120 px plate (today 239), a 2-line description, Show on floor plan and Save, Where and Hours rows, Sources (closed; today open by default, 567 px), "More in Fashion" (4 tiles). "Halal status: Not published" and "Price: Not published" rows go. Phone about 2,400 px (today 4,711, 1,818 of it footer). First screen 12 / 18.

#### 3.4.9 Lounges `/kul/lounges`

One list grouped by terminal and side: "Terminal 1 · After security (8)", "Terminal 1 · Location not confirmed (2)", "Terminal 2 · After security (1)". Each row: plate, name, location, hours, "Show on map", "Operator ↗". One sentence at the top: "Access and prices are set by each operator; check with them or your airline." The second list ("Lounges and rest Malaysia Airports lists", whose cards say "Also described above") merges in, keeping its 2 extra names. "Rest airside or landside?" moves to Transit. Phone about 2,400 px (today 11,645). First screen 13 / 20.

#### 3.4.10 Transit `/kul/transit`

Back link, h1 "Changing planes at KLIA", the planner (arrive T1/T2, international/domestic; next flight T1/T2, international/domestic; one booking or separate; time between flights), then the result: verdict ("Looks workable: our estimate 55 min to 1 h 50 min; you have 2 h", Estimate), 3 steps, "Confirm the minimum time with your airline". When the result involves a terminal change, one line: "You change terminals. How ›" (to Transport). Then "Long layover?" with "Lounges and rest ›" and 2 rows (valid documents, Malaysia Digital Arrival Card); "First flight late?" one card with its links; "▸ How we estimate"; Sources. The duplicated "Changing terminals" block (2,037 px) and the legend go. Phone about 2,700 px (today 11,921). First screen 13 / 23.

Transit pages with no airport facts (Penang, Langkawi, Subang) become short pages: the honest line, "Connecting at KLIA? ›", "If your first flight is late ›" and "▸ Connections anywhere: the basics" (closed). About 1,400 px (today 5,492).

#### 3.4.11 Coming-soon section pages (one empty state)

```
┌──────────────────────────────────────┐
│ ‹ Penang                             │
│ Shops and food at Penang             │
│ Not in this prototype yet.           │
│ Ready at: KLIA ›                     │
│ Check today: Official website ↗      │
│ ☏ +60 3 8777 0000 (group line)       │
│ Ask the concierge ›                  │
│ footer                               │
└──────────────────────────────────────┘
```

The Kota Kinabalu map page's short empty state becomes the only one. Removed: the 240 px photo and its credit, "Not here yet", "What this page will show" (roadmap copy, summarised in About this prototype's "What production would need"), "Ready now for {airport}" (the pill sheet), the 3 large photo cards to other airports (now one line). About 1,400 px (today 5,310). First screen 11 / 14.

### 3.5 National pickers and All airports

#### 3.5.1 The 7 national pickers: `/flights`, `/map`, `/facilities`, `/transport`, `/parking`, `/shop-dine`, `/lounges`

These open when a section is chosen with no airport chosen. Each is one screen: the answer to "which airport?".

```
┌──────────────────────────────────────┐
│ alert · banner · header [Choose ▾]   │
│ Terminal maps                        │ 28/600
│ Choose an airport.                   │
│ [KLIA            ] [Penang          ]│ equal tiles: name + value
│ Terminal 1 and 2   3 levels,         │
│ every level        10 places         │
│ ▸ Not yet at 37 other airports       │ closed list; each links to its short page
│ footer                               │
└──────────────────────────────────────┘
```

- `/flights` lists the 6 airports with full guides as tiles and the 15 flights-only airports as rows.
- No video hero, no Pause, no picker helper sentence, no visible video description, no map, no "Why some airports are coming soon", no demo note.
- Choosing an airport sets it and goes to that airport's section, as these pages already do.
- About 1,400 px on the phone (today 5,439 to 6,390); `/flights` about 2,000 px. First screen 11 / 14 (today 10 / 20, and today the phone's first screen showed no airport at all).
- **Why not merge them into 4 pages, as audit 1 suggests.** Each menu item needs a landing page named after it when no airport is chosen. At one screen each, `/parking` beside `/transport` no longer costs the visitor anything, and the menu stays literal ("Parking" opens a page called Parking). Merging would put a filtered view or a redirect behind two of the menu's names.

#### 3.5.2 All airports `/airports`

h1 "All 39 airports", the search field directly under it, an "All / International / Domestic / STOLport" segmented control (the state select inside a Filter button), then International (5 equal tiles, the KLIA tile with its T1 and T2 links), Domestic (16 rows with code, name, place and one badge), "▸ 17 STOLports" (closed on both widths), and the map: "▸ Show on a map" on the phone, beside the lists and sticky on the desktop, with its legend and coastline note. This page is the map's only home. "Start with" goes (the KLIA tile has both terminals). About 2,550 px on the phone (today 8,105). First screen 15 / 25.

### 3.6 Help, notices, assistance

#### 3.6.1 Help centre `/help`

```
┌──────────────────────────────────────┐
│ alert · banner · header              │
│ Help                                 │ 34/600
│ ⌕ Delay, lost item, wheelchair...    │ fully on the first screen (today behind the bar)
│ [Flights and delays] [Baggage       ]│
│ Delayed or cancelled? Bag did not     │ each value answers the topic's top question
│ Your airline handles  arrive? Report  │
│ it.                   it to your      │
│                       airline.        │
│ [Lost property     ] [Terminals     ]│ "Lost in the terminal? Malaysia Airports Lost & Found"
│                                       │ "KLIA has two terminals; check your booking"
│ [Parking and       ] [Assistance    ]│ "Fares, car parks, taxis" / "Wheelchairs, hidden
│  transport                            │  disabilities, help on the day" (→ /accessibility)
│ [Feedback and      ] [Scam alerts   ]│ "Not resolved? How to escalate" / "Book taxis only
│  complaints                           │  at the coupon counters"
│ [Contact           ]                  │ "+60 3 8777 0000, group line"
│ ☏ Call Malaysia Airports             │ one row
│ footer                               │
└──────────────────────────────────────┘
```

9 tiles. "About this prototype" and "Privacy and your data" stop being help topics (footer pages; their URLs redirect). The 6 "Common questions" become the tiles' answering lines (4 of them) or stay one tap away on their topic pages (the refund rule and the MDAC fee). About 1,800 px on the phone (today 11,081). First screen 13 / 22 (today 12 / 23, with no topic visible on the phone).

#### 3.6.2 Help topic `/help/{topic}` (for example Baggage)

Back link "‹ Help", h1, one line, the questions as accordions with "who handles it" as the first line of each answer, "Related: Baggage guide · Security screening guide" (one line), Sources. Removed: the eyebrow, "Who handles what" as its own block, the legend (525 px), "Still need help?", "Other help topics" (546 px). About 2,000 px on the phone (today 4,438). First screen 12 / 17.

#### 3.6.3 Contact Malaysia Airports `/help/contact` (the one contact page)

h1, one line ("For bookings, flight times and bags, contact your airline first."), then channels as rows: group line, email, KLIA Terminal 1 and corporate office line, live chat, MYairports app, feedback website; then (anchor `#company`) the corporate office address (Estimate) and "Investors: privately held since February 2025. Ownership ›". Sources. The repeated h2, the 3 "Hours and scope not published" lines, the single repeated question and the circular "Official contacts" card go. `/corporate/contact` redirects here. About 1,700 px (today 5,338 and 5,767 for the two pages). First screen 13 / 18.

#### 3.6.4 Travel notices `/notices`

h1, one line, then the list at once: notices in effect and coming up, each a disclosure (place, title, dates, state). "▸ Past notices (1)". Then the demonstration example, 2 lines with its Demo tag and octagon (round 14 keeps it on this page). The filters appear only when there are more than 10 notices (there are 6). The "Notice status" counts card goes, as does the notice "Flight information on this site is simulated" (a site disclaimer, already carried by every board's Demo line and by About this prototype). About 1,600 px (today 4,538). **First screen 13 / 18 (today 8 / 21, and no real notice was visible on the phone).**

#### 3.6.5 Assistance and accessibility `/accessibility`

Back link "‹ Help", h1, one line, "On this page ▾" (sticky, 4 items), then: Ask for assistance (through your airline, 3 steps; through the airport, its page; "Contact Malaysia Airports ›"), Hidden disabilities (2 lines, the Butterfly Effect, "Read the guide ›"), Accessible facilities (step-free routes on the map, assistance services, accessible toilets: ask at an information counter; Penang and Kota Kinabalu links), Settings for this site (the display panel, its home), "Accessibility statement ›". The 4 contact cards, the "Not published yet" paragraph (it is word for word on About this prototype) and the legend go. "My needs" moves to My journey (it feeds the timeline). About 3,800 px (today 13,002). First screen 11 / 15.

### 3.7 Travel guides

#### 3.7.1 Travel guides `/guides`

h1 "Travel guides", one line, 12 equal tiles under 4 small headings: Before you fly (First time flying "Your first trip, step by step"; Departing "From your door to the gate"; Check-in and bag drop; Security screening "Liquids, power banks, the checkpoint"; Baggage), Borders and arriving (Immigration and customs; Arriving), Extra needs (Families; Reduced mobility; Hidden disabilities; Older travellers), Changing planes (at KLIA, to `/kul/transit`). No moving photo and no Pause, no scope chips, no promo cards for My journey and Help, no legend. About 1,850 px (today 9,867). First screen 12 / 23 (today 12 / 22, with no guide visible on the phone).

#### 3.7.2 A guide `/guides/{topic}` (for example Departing)

Back link "‹ Travel guides", h1, one line, then the steps under their section headings (no "On this page" chips for 3 sections). Each step keeps its tag when it is Estimated or Suggestion. "At specific airports" becomes closed rows by airport ("At KLIA (3)", "At Penang (1)", "At Kota Kinabalu (1)", "At Kuching (1)") at natural height; the 4 KLIA notes that repeat steps 4 and 5 merge into those steps; the 2 parking notes move to the parking pages. "Related: Check-in · Security · Baggage" as 3 text links. One "Sources and dates" at the end with "Checked 16 November 2026", each source numbered by step (the 18 per-step toggles go). Departing about 3,800 px (today 11,363); Security about 4,300 px (today 7,909), with "Applies to: International flights" said once under its heading instead of 5 times. First screen 10 / 14.

The departing guide gains links from the home Travel guides tile, the menu (by name), the footer and each airport's flight detail ("New to flying from KLIA? Departing guide ›" inside step 1). Today it is linked from no page outside `/guides`.

### 3.8 Corporate

#### 3.8.1 The corporate local navigation (all corporate pages)

Sticky under the header. Phone: "Corporate" (link to the overview) and "Sections ▾" (a sheet with the 10 items). Desktop: "Corporate" and the 9 section names in one 44 px row. On the overview the row of section names is hidden, because the tiles below are the navigation. "‹ Passenger site" goes (the global header is the passenger site). The eyebrow and the "An independent concept, not the official corporate website" card (on 24 pages) go; one "Malaysia Airports corporate website ↗" link sits at the end of the local navigation.

#### 3.8.2 Corporate overview `/corporate`

```
┌──────────────────────────────────────┐
│ Corporate                 Sections ▾ │ sticky local nav
│ Malaysia Airports                    │ 34/600
│ The company that runs Malaysia's     │ one line
│ airports.                            │
│ [About         ] [Leadership       ] │ "History, ownership, values" / "Board and management"
│ [Our airports  ] [Business with us ] │ "5 international, 17 domestic, 17 STOLports" /
│                                      │ "Tenders, retail space, advertising, cargo"
│ [Sustainability] [Careers          ] │ "Net zero target, carbon accreditation" /
│                                      │ "Openings on the official portal"
│ [Media centre  ] [Governance       ] │ "14 news items, monthly traffic" / "Annual reports,
│                                      │ whistleblowing"
│ [Contact       ]                     │ "+60 3 8777 0000, group line"
│ Latest news                          │
│ 26 Oct 2026 · September passenger    │ 3 rows: date, title
│ traffic ...                          │
│ All news ›                           │
│ footer                               │
└──────────────────────────────────────┘
```

No moving photo or Pause, no "In numbers" (the figures stay on Our airports and in the media centre), no Vision and Brand promise (About), no leaders block (Leadership), no "Travelling?" card. The 9 sections move from y = 3,422 to the first screen. About 1,900 px (today 9,197). First screen 14 / 20 (today 11 / 27).

#### 3.8.3 The corporate pages

All share: local navigation, h1 and one line, the content, one "Sources and dates" (the per-fact "As of" dates go into it; where all figures share a date, one "Figures as of 20 January 2026" line under the heading). No disclaimer card, no eyebrow, no photo hero.

| Page | Blocks after the change | Phone height (today) | First screen |
|---|---|---|---|
| About | "On this page ▾" (sticky, 6); History (the latest 4 milestones, "▸ 13 earlier, 1992 to 2025" closed on both widths); What Malaysia Airports does (2 facts); Ownership (3 rows: owner, consortium, delisted 25 Feb 2025; "▸ Privatisation details"); Vision, brand promise and values; "▸ Group companies (5)", "▸ Operating Agreements (5)", "▸ Awards and ratings (4)" closed on both widths; "Leadership ›" | about 4,800 (10,349; desktop 10,945) | 12 / 16 |
| Leadership | Tabs "Board of Directors (11)" / "Management team (18)"; portraits in 2 columns; "▸ Board committees (7)" in the Board tab; one source line at the end | about 3,600 (12,428) | 13 / 22 |
| Our airports | One sentence on how the 39 are classified ("Browse all 39 airports ›"); the 5 international airports; the Senai, Kerteh and Tanjung Manis note; "How busy" as one row of 3 figures with one source line; Building the network (3 projects, 2 lines each) | about 3,800 (7,874) | 12 / 18 |
| Business with us | The fake-vendor warning in 2 lines; 7 equal tiles (title and one line each); "Start a conversation: Contact ›". The 7 "Dedicated channel: Not published" rows go | about 2,300 (7,224) | 12 / 20 |
| Careers | The portal card ("Open the careers portal ↗"); "Apply only through the official portal; never pay a fee. Scam alert ↗" | about 1,500 (4,151) | 11 / 14 |
| Governance | Whistleblowing; Anti-bribery and integrity; "Ownership and board ›", "Operating Agreements ›" as one-line links; Annual reports (2023 open, "▸ 2014 to 2022") | about 2,500 (7,309) | 13 / 20 |
| Media centre | One line; News as 14 compact rows (date, tag, title; about 110 px each, natural height); "Traffic statistics" (latest 3 rows, "▸ All 14 periods") | about 2,900 (12,083) | 13 / 20 |
| News article | Back link "‹ Media centre", h1, date and tag, body, "Airports in this story" chips, "▸ 4 sources" (closed), "More news" as 3 links | about 2,200 (4,940) | 11 / 15 |
| Sustainability | Targets (3 rows); Airport Carbon Accreditation table; "Sustainability news (3) ›" | about 2,400 (6,397) | 12 / 15 |
| Contact | Redirects to `/help/contact#company` | — | — |

### 3.9 About and legal

| Page | Layout after the change | Phone height (today) | First screen |
|---|---|---|---|
| About this prototype (the one provenance page) | h1, one line; "On this page ▾" (sticky): What this is and is not; Real and demonstration data (the table of 10 areas, plus the critical-alert example row); **What the labels mean** (the only definition of Official, Estimated, Suggestion, Demonstration data: `#labels`, linked from every Sources disclosure); How facts were sourced (5 short points, 2 figures); **What we have not checked** (6 airports, each closed, `#gaps-{code}`; it receives the accessibility "Not published yet" paragraph, the car-rental gap, the shops coverage figures and the 9 pages' gap links); "▸ What production would need" (the table; it also summarises the coming-soon roadmap); Known limitations (bullets); How it was built (the only link to the design system) | about 6,700 (15,041) | 10 / 13 |
| Accessibility statement `/accessibility/statement` (new) | h1, "Last reviewed 6 December 2026", the WCAG 2.2 AA aim, keyboard focus, moving headings, terminal plans, "▸ How we test and known limitations", the accessibility and performance targets (moved from About this prototype), "Report a problem: Contact ›" | about 3,600 (inside the 13,002 px page today) | 9 / 12 |
| Photo credits `/credits` | Note on whose photographs these are; the Malaysia Airports name and logo; map data; then every group closed with a count ("▸ Penang · 8 photographs", "▸ Airline and shop logos · 51", "▸ Video · 4 clips"); typeface. Complete licence text stays in the HTML | about 2,300 (34,573) | 9 / 13 |
| Privacy | h1, "On this page ▾"; In short (4 bullets); Clear your data (actions); What we measure (the toggle and 2 lines); What the concierge sends (3 lines); "▸ What is stored on this device (10 keys)"; Malaysia Airports' own privacy notice ↗. The production intentions move to About this prototype | about 4,300 (9,272) | 10 / 13 |
| Terms | Unchanged text; the card frame goes so it reads as a plain document | about 3,400 (4,615) | 8 / 12 |
| Design system | Unchanged, still `noindex` and disallowed in `robots.txt`; out of the footer; one link from About this prototype | 56,886 (unchanged) | — |

### 3.10 Utility pages

| Page | Layout after the change | Phone height (today) | First screen |
|---|---|---|---|
| Search `/search` | h1 "Search", the field, and when empty the palette's 6 quick links (today an empty prompt) | about 1,800 (2,792) | 13 / 18 |
| Concierge `/concierge` | h1, one line, "Answering for: KLIA ▾", the field and Ask, 4 suggestions and "More questions ▾", "▸ How answers are put together" (the legend and the privacy detail inside), "Contact Malaysia Airports ›" | about 2,100 (4,127) | 12 / 16 |
| My journey `/journey` | h1, one sentence and "Find a flight"; the flight search; saved flights; "Where I parked"; "My needs" (moved from Assistance); saved places as one line while empty; "Saved on this device only." | about 1,900 (3,625) | 11 / 15 |
| Offline `/offline` | h1, one line; connection state; one list "Works without a connection / needs one"; 4 rows (Your journey, Your airport, Travel guides, Help) | about 2,100 (4,520) | 10 / 13 |

### 3.11 All pages at a glance

Proposed figures are design estimates; today's are the auditors' measurements.

| Page | Height 390, today | Height 390, proposed | 1st-screen choices 390, today → proposed | 1440, today → proposed |
|---|---:|---:|---|---|
| Home | 10,422 | ~3,600 | 21 → 11 | 28 → 14 |
| National picker (×7) | 5,439–6,390 | ~1,400 (`/flights` ~2,000) | 10 → 11 | 19–20 → 14 |
| All airports | 8,105 | ~2,550 | 12 → 15 | 25 → 25 |
| KLIA index | 9,591 | ~1,800 | 13 → 14 | 34 → 21 |
| Penang index | 8,159 | ~1,700 | 11 → 14 | 32 → 19 |
| Flights-only index (Ipoh) | not audited | ~1,300 | — → 10 | — → 13 |
| Pangkor index | 5,698 | ~1,250 | 11 → 10 | 24 → 13 |
| Flights board | 5,602 on load | ~4,300 on load | 24 → 20 | 41 → 30 |
| Flight detail | 6,856–9,480 | ~3,400 | 10–12 → 13 | 27–29 → 17 |
| Terminal map (KLIA / Penang) | 8,791 / 10,831 | ~2,800 / ~2,300 | 14 → 15 | 29 → 21 |
| Facilities | 12,712 | ~2,400 | 16 → 15 | 29 → 24 |
| Transport | 9,616 | ~2,300 | 12 → 12 | 27 → 20 |
| Parking | 9,732 | ~1,900 | 13 → 12 | 28 → 16 |
| Shops and food | 32,109 | ~3,000 (+ on demand) | 14 → 16 | 28 → 26 |
| Outlet | 4,711 | ~2,400 | 12 → 12 | 28 → 18 |
| Lounges | 11,645 | ~2,400 | 11 → 13 | 24 → 20 |
| Transit (KLIA) | 11,921 | ~2,700 | 11 → 13 | 24 → 23 |
| Coming-soon section | 5,310 | ~1,400 | 12 → 11 | 25 → 14 |
| Help centre | 11,081 | ~1,800 | 12 → 13 | 23 → 22 |
| Help topic | 4,438 | ~2,000 | 11 → 12 | 26 → 17 |
| Contact (merged) | 5,338 + 5,767 | ~1,700 | 11 → 13 | 28–31 → 18 |
| Travel notices | 4,538 | ~1,600 | 8 → 13 | 21 → 18 |
| Assistance | 13,002 | ~3,800 | 15 → 11 | 24 → 15 |
| Travel guides | 9,867 | ~1,850 | 12 → 12 | 22 → 23 |
| Departing guide | 11,363 | ~3,800 | 12 → 10 | 22 → 14 |
| Corporate overview | 9,197 | ~1,900 | 11 → 14 | 27 → 20 |
| Corporate pages | 4,151–12,428 | ~1,500–4,800 | 10–17 → 11–13 | 27–35 → 14–22 |
| About this prototype | 15,041 | ~6,700 | 15 → 10 | 24 → 13 |
| Credits | 34,573 | ~2,300 | 8 → 9 | 20 → 13 |
| Privacy | 9,272 | ~4,300 | 14 → 10 | 24 → 13 |
| Search / Concierge / Journey / Offline | 2,792 / 4,127 / 3,625 / 4,520 | ~1,800 / ~2,100 / ~1,900 / ~2,100 | 9 / 16 / 8 / 9 → 13 / 12 / 11 / 10 | 19 / 31 / 17 / 18 → 18 / 16 / 15 / 13 |

Where a count rises (notices, search, the hub on the phone, guides on the desktop), it rises because the first screen now shows the page's real choices (the notices, the topics, the sections) instead of a hero or a counts card. The phone footer falls from 1,818 to about 650 px on every page, which is most of the saving on short pages.

---
## 4. Cut list: every audited block and where it goes

Verdicts: **Keep**, **Shorten**, **Collapse** (closed behind a tap, still in the HTML), **Move** (to a named place), **Merge** (into another block), **Remove** (with the reason nothing is lost). Block IDs are the auditors'. Where two audits reuse an ID, the page column tells them apart; I prefix the security guide's blocks "GS" and the help contact page's "HCT".

### 4.1 Shell, overlays and footer (audit 1, sections 2 and 7.1; audit 2, 4.0)

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| S1 / C1 | Alert strip | Keep | Every page, same component. The demo alert gets a short phone text ("Example only", with "Alert" and the Demo tag), so it is one line. Real alerts are never shortened. Owner option D-3: demo on home and notices only |
| S2 / C2 | Concept banner | Keep | Exact text and link unchanged. The only up-front honesty line |
| S3 | Utility links: Assistance, Corporate site, EN/BM, Display settings | Move | Assistance → Help group and footer. Corporate → "More from Malaysia Airports" (menu) and footer column. Display settings → Help group (desktop), Menu row (phone), footer, and its page home on `/accessibility`. EN/BM stays in the banner (desktop), Menu (phone) and footer |
| S4 | Logo | Keep | Header only (the footer logo goes) |
| S5 / C3 | Main navigation, 6 plain links | Remove and replace | 4 group buttons that open the one index panel (3.1.2), listing about 45 destinations by name |
| S6 | Airport chooser | Keep and extend | The pill: choosing navigates to the airport index; once chosen, it opens the airport sheet. STOLports collapsed inside the chooser |
| S7 | Search palette | Keep | 6 quick links with "Ask the concierge" first; the demo footnote shows only with flight results |
| S8 | My journey | Keep | Header icon, bottom bar, Flights group, footer |
| S9 | Concierge header button | Remove | Help group, first quick link in search, `/concierge`, footer. Decision D-5 |
| S10 | Phone menu sheet (1,525 px, 28 controls) | Replace | Two-level Menu (3.1.3): 10 controls on level 1, every destination on level 2 |
| S11 / C11 | Phone bottom bar | Keep | Unchanged |
| S12 | Breadcrumbs and "‹ Home" back links | Shorten | One back link on depth-2+ pages; "‹ Home" removed (logo and bar go home); breadcrumbs stay in JSON-LD |
| S13 | Pause controls (8 video or motion heroes) | Keep where video stays | Home only. The 7 section-page heroes and the hub videos become stills, so their Pause buttons go with them |
| — | Chooser: 17 STOLports listed open | Collapse | "Show 17 STOLports" in the chooser and on `/airports` |
| — | Palette: 8 quick links | Shorten | 6; Assistance and All airports are in the menu |
| — | Concierge panel: 6 questions, privacy box | Shorten | 4 questions, one privacy line with a link |
| — | Display panel | Keep | Unchanged |
| C4 | Airport band (code, clock, terminal switch, Sections) | Remove | Name and clock: the airport index hero. Terminal switch: the pill sheet. Sections: the pill sheet. Back to the overview: "‹ KLIA" and the pill |
| C5 | Section tabs (9 pills) | Remove | The airport index grid, the pill sheet, the Airport group of the menu, the footer Airport column |
| C6 | Phone Sections panel | Keep: it is the model | Becomes the airport sheet opened by the pill on every page (hub and flight detail included) |
| C7 | Photo band on section pages, with credit | Remove | Credits on `/credits`; the hub keeps a still photo |
| C8 | Page eyebrows ("Getting here", "In the terminal", "Shops and lounges") | Remove | One naming scheme: the section name |
| C9 | "What we have not verified" / "Not in this directory" / "Not listed here" blocks | Move | Inside each page's Sources disclosure ("What we have not checked at KLIA ›") → About this prototype `#gaps-{code}` |
| F1 | Footer logo and tagline | Remove | Header logo; the tagline offers no action |
| F2 | "What this prototype is" card | Remove | Concept banner; the legal line; "About this prototype" in the footer's About this site column |
| F3 | Passengers column (6) | Expand | Flights, Airport, Travel guides, Help and Airports columns: every passenger page |
| F4 | Company column (3) | Expand | Malaysia Airports column with all 10 corporate pages |
| F5 | Transparency and legal (6) | Shorten | About this site: About this prototype, Privacy, Terms, Accessibility statement, Photo credits (+ Display settings in Help). Design system and the second accessibility link removed |
| F6 | Official contacts and the 12 px note | Shorten | One call line above the legal line ("group line" in the label says what the note said) |
| F7 | Legal line with the trademark credit | Keep | Verbatim (rule) |
| — | Phone footer layout (1,818 px) | Collapse | Tap-to-open rows, about 650 px folded |

### 4.2 Home (audit 1, section 3)

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| H1 | Hero: eyebrow, h1, search card with arrivals toggle, 6 section tiles, desktop "Departing now" card, visible credit | Shorten | Keep h1, one line, one flight field (departures and arrivals together), Pause. Eyebrow removed (says nothing actionable). "Departing now" removed (the same flights are in "Departing next"). Arrivals toggle merged into the field's results. The 6 tiles → the 12-tile index on screen 2. Credit → `/credits` |
| H2a | Mode tabs (Departing, Arriving, Transiting, Meeting someone) | Remove | They reordered the same 6 tiles; the index shows all sections at once. Transit and the arriving guide cover the transit and meeting cases |
| H2b | Operational notice card | Remove | Alert strip (critical); Travel notices tile with its value; Help group; footer |
| H2c | "Getting to the airport" and "Terminal guidance" cards | Remove | Transport tile; terminal guidance in the KLIA Terminal map tile ("Terminal 1 and 2") and the Terminals help topic |
| H2d | "Services at KLIA now: status not available" | Remove | It reported that there is no status. A notice in effect appears as the airport index status line |
| H3 | Flight board preview (8 rows, 2 demo labels, lead, refresh line) | Shorten | "Departing next": 5 rows, one demo line with About, "All flights ›". Lead, refresh line, "A preview of the next 8 flights", second badge and desktop banner removed (the one demo line says it) |
| H4 | Discover Malaysia (2 card groups, stats panel, 2 maps) | Shorten | "39 airports. One network.": 4 photo tiles and "All 39 airports ›". KLIA T1 / T2 / Subang cards → the chooser's Main airports. Stats → Our airports (corporate). Maps → `/airports` only |
| H5 | "Your journey, step by step" (legend, sample timeline, save) | Remove | My journey (bottom bar, header, Flights group). Legend → About this prototype `#labels`. The real timeline is on every flight detail |
| H6 | "Ask in your own words" (3 questions, sample answer, disclaimer) | Remove | Concierge in the Help group, the search palette and `/concierge`; the panel carries its own disclaimer |
| H7 | Shop and dine section (3 filter chips, photo card, source sentence) | Remove | Shops and food tile; the filters live in the directory; the source sentence in its Sources disclosure |

### 4.3 National pages, All airports and utility pages (audit 1, sections 4 to 6)

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| N1 | Section hero: video or moving photo, Pause, breadcrumb, eyebrow, picker, helper sentence, visible video description, credit | Shorten | h1 and "Choose an airport." The ready airports are the picker. No video (Pause goes). Helper sentence removed (choosing navigates, so it needs no promise). Video description kept as accessible text only. Credit → `/credits` |
| N1b | `/flights` demo note | Remove | No flight data is shown on that page; every board labels itself |
| N2 | Ready airports | Keep, move up | Equal tiles directly under the h1 |
| N3 | Coming-soon map panel (1,412 to 1,968 px) | Collapse | "▸ Not yet at 37 other airports" (each links to its short page). The map lives on `/airports` |
| N4 | "Why some airports are coming soon" | Remove | About this prototype (How facts were sourced); the collapsed row says "not yet in this prototype" |
| — | Audit 1's merge of 7 pages into 4 | Not adopted | Kept as 7 one-screen pickers so every menu name has its own page (3.5.1). The overlap now costs one screen at most |
| A1 | `/airports` header, eyebrow, "‹ Home" | Shorten | h1 and lead; eyebrow and back link removed |
| A2 | International airports (5) | Keep | Equal tiles |
| A3 | Map figure | Keep here only | "▸ Show on a map" on the phone; beside the lists on the desktop |
| A4 | "Start with" (KLIA T1, T2) | Remove | The KLIA tile has both terminals; the chooser lists them |
| A5 | Filters and legend (599 px, 1,734 px down) | Move, shorten | Search under the h1, a type segmented control, state in "Filter"; the badge legend removed (the badges read on their own) |
| A6 | Domestic airports (17) | Keep | Rows |
| A7 | STOLports (17) | Collapse | Closed on both widths |
| — | `/airports/not-published` | Keep | 308 redirect, unchanged |
| Search header | "‹ Home", h1, line | Shorten | h1 and field |
| Search field and empty state | — | Keep, extend | The 6 quick links as the empty state |
| Concierge header | — | Keep | |
| Concierge assurance and setup | "How answers are put together", airport, privacy box, AI wording | Shorten | One line, "Answering for" select, "▸ How answers are put together" holding the legend and privacy detail |
| Concierge ask | — | Keep | |
| Concierge "Try asking" (11) | — | Shorten | 4, then "More questions ▾" |
| Concierge legend | — | Move | Inside "How answers are put together"; the definition on About this prototype |
| Concierge "Speak to Malaysia Airports" (with sources) | — | Shorten | "Contact Malaysia Airports ›"; sources on the contact page |
| Concierge "Your privacy" | — | Remove | Said once in the line above (it was said twice) |
| Journey header | — | Keep | |
| Journey explainer card | — | Shorten | One sentence and one button |
| Journey flight search | — | Keep | |
| Journey "Where I parked" | — | Keep | Also fed by the parking page's sheet |
| Journey "Saved places" (empty) | — | Collapse | One line while empty |
| Journey device note | — | Keep | One line |
| Offline header | — | Shorten | One-line lead |
| Offline "Your connection" | Two bullet lists | Shorten | One list |
| Offline "Before you lose signal" | 4 cards | Shorten | 4 rows |

### 4.4 Airport index (audit 2, 4.1, 4.12 to 4.14)

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| KUL 1 | Hero: video, eyebrow, h1, clock, terminal switch, status line with provenance clause | Shorten | Still photo, h1, place, clock. Terminal switch → pill sheet. Status line only when a notice is in effect today, without "From notices published up to..." |
| KUL 2 | Find a flight (and desktop "Try" chips) | Remove | The Flights tile (first in the grid) opens the board with its search; the home hero field; the bottom bar |
| KUL 3 | Section tabs | Remove | The grid on the same page, the pill sheet |
| KUL 4 | At a glance (4 tiles) | Merge | Their numbers become tile values ("4 car parks", "214 shops and restaurants") |
| KUL 5 | Services now (status not available, demo queue estimates) | Remove | Queue estimates on the flight detail's security step (Demo). Any service notice in effect → the status line and the Notices tile |
| KUL 6 | Notices for KLIA | Merge | The Travel notices tile value; the status line when a notice is in effect |
| KUL 7 | Explore KLIA (4 photo tiles, meta sentence) | Merge | The grid |
| KUL 8 | What do you need at KLIA? (4 task radios, 6 tiles) | Remove | Same destinations as the grid; Transit is a tile |
| KUL 9 | Departures preview (6 rows) | Remove | Flights tile (next departure, Demo); the board; the home "Departing next" |
| KUL 10 | Services you can book (2 identical Fast Track cards) | Move | One "Fast Track" row in Facilities; the flight detail's Fast Track step |
| KUL 11 | Key facts | Move | "About KLIA" disclosure under the grid |
| KUL 12 | Official contacts (5 cards) | Shorten | KLIA line, live chat and app in "About KLIA"; "All contacts ›" → the contact page |
| PEN hub | Explore tile "Shops and food · Coming soon" | Remove | "Not yet at Penang: Shops and food" line; the short coming-soon page |
| PEN hub | "This airport's own phone number: Not published" and 2 group cards | Shorten | Group contacts in "About Penang" and the footer; the "not published" line goes (nothing to act on) |
| PEN hub | What do you need (1,451 px), Services now, Notices, Key facts | As KLIA | As KUL 5, 6, 8, 11 |
| BKI hub | Explore missing Facilities, Parking, Transit, Transport tiles | Fix | The grid is built from the pages that exist, so Kota Kinabalu shows all 7 ready sections |
| PKG 1 | Hero | Keep | |
| PKG 2 | Tabs with 8 dashed coming-soon pills | Remove | Pill sheet shows Overview and one "Not yet here" line |
| PKG 3 | "0 notices shown" | Remove | Nothing to show; Travel notices in the menu and footer |
| PKG 4 | "Limited information in this prototype" | Shorten | One sentence |
| PKG 5 | Explore Pangkor: 4 coming-soon photo tiles (1,094 px) | Remove | They led only to placeholders; the URLs still work |
| PKG 6 | Empty 112 px section | Remove | A bug (an empty Suspense boundary inside padding) |
| PKG 7 | Key facts with unverified fields | Shorten | Code and location in the hero; unverified fields (IATA "not yet verified", ICAO "not confirmed", airlines "not published") go to the airport's gaps on About this prototype |
| PKG 8 | Official contacts | Shorten | Official website and the group line as two rows |

### 4.5 Airport sections (audit 2, 4.2 to 4.11)

| Page | ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|---|
| Board | 1 | Airport band | Remove | "‹ KLIA" and the pill |
| Board | 2 | Heading | Keep | Desktop: the h1 without the lead ("times are airport time" is in the board footer) |
| Board | 3 | Departures / Arrivals | Keep | |
| Board | 4 | Search, 4 status chips, Pause | Shorten | Search kept; chips and terminal → "Filter"; Pause → icon in the board header |
| Board | 5 | Demo strip (desktop long banner) | Keep, shorten | One line on both widths, visible in every scrolled view |
| Board | 6 | Board header, quiet-night note | Shorten | Date, "Updated", Earlier |
| Board | 7 | Rows | Keep | Round 14 |
| Board | 8 | Board footer | Keep | |
| Detail | 1 | Back link, breadcrumb | Keep | "‹ KLIA flights"; the pill adds section navigation |
| Detail | 2 | Title | Keep | |
| Detail | 3 | Your next step (with Fast Track) | Shorten | One sentence and "See this step"; Fast Track stays a step |
| Detail | 4 | Status card | Keep | Aircraft into the check-in counters disclosure |
| Detail | 5 | Actions (5) | Shorten | Save, Follow, "More ▾" (Share, Add to calendar); "My needs" button removed (it jumped to block 6) |
| Detail | 6 | My needs | Collapse | "▸ Personalise these steps" |
| Detail | 7 | Steps with badges, boxes and sources | Collapse | Next 2 steps open, the rest one-line titles; only Estimated, Suggestion and Demo tags; boxes inside each step; sources in the page's one Sources disclosure |
| Detail | 8 | If delayed or cancelled | Shorten | One line and one link |
| Detail | 9 | "AirAsia at KLIA" | Remove | Step 1 says the same (terminal) |
| Map | 1 | Band | Remove | Pill |
| Map | 2 | Title and terminal | Keep | The desktop band's duplicate switch goes with the band |
| Map | 3 | Viewer | Keep | Phone level select instead of 7 tabs; the "not to scale" chip stays |
| Map | 4 | Key (239 px) | Collapse | "Key" button on the plan |
| Map | 5 | List of places (desktop 9,813 px) | Keep phone, collapse desktop | Fixed-height side panel on the desktop |
| Map | 6 | Search this map | Move | Into the viewer bar |
| Map | 7 | Directions (351 px) | Collapse | Opens on "Route here" |
| Map | 8 | Published, without a position (4,133 px) | Move | "Not drawn on the plan (13)", a closed group in the list of places |
| Map | 9 | About this map and legend (990 px) | Shorten, move | One sentence and the official map link in Sources; legend → About this prototype |
| Facilities | 1 | Intro, eyebrow, map chip | Shorten | h1 only; the map is in the pill |
| Facilities | 2 | Photo band | Remove | C7 |
| Facilities | 3 | Most looked for | Keep | First 4 rows of the one list |
| Facilities | 4 | Filter button | Remove | One list of 16 kinds needs no filter; site search finds places |
| Facilities | 5 | 22 facility cards with "Not published" rows | Merge | Into the one list of kinds; lounges and hotels → Lounges ("Lounges and hotels ›"); one "ask at an information counter" line per kind instead of per field |
| Facilities | 6 | Not published yet (accessible toilet, toilets) | Shorten | One row "Toilets: ask at an information counter" |
| Facilities | 7 | Services Malaysia Airports lists (78, 16 accordions) | Keep | The single list pattern; intro and source line → Sources |
| Facilities | 8 | Not in this directory | Move | Sources (C9) |
| Transport | 1 | Intro, lead, desktop chips | Shorten | h1; the chips' targets (between the terminals, parking) are lines further down |
| Transport | 2 | Photo band | Remove | C7 |
| Transport | 3 | Answer card | Keep | The closing line ("Taxis, e-hailing, sources and dates are below") goes |
| Transport | 4 | Scam warning note (432 px, repeated in 2 cards) | Shorten | One line and "Scam alerts ›"; the 2 card copies removed; the full story on the Scam alerts topic |
| Transport | 5 | Compare your options (3,141 px) | Shorten | Destination select, sort menu, option rows with details inside; photo, sort explanation and "unless marked" line go; "Not listed for KL Sentral" one line |
| Transport | 6 | Not covered here yet (car rental) | Shorten, move | "Driving? Parking at KLIA ›"; car rental → gaps on About this prototype |
| Transport | 7 | Between the terminals (1,665 px) | Keep, shorten | Canonical home: one warning line and 2 rows. Removed from Transit |
| Transport | 8 | Inside the terminal (Aerotrain, 813 px) | Shorten | One row |
| Transport | 9 | What we have not verified | Move | Sources |
| Parking | 1 | Intro and chips | Keep | The chips become the 2 tool buttons; eyebrow goes |
| Parking | 2 | Photo band | Remove | C7 |
| Parking | 3 | Prices at a glance (table, per-row notes, big official button) | Keep, shorten | The answer; one "rates not verified" note; the official button as a link; LTCP tip as a row note; "Other ways" → "Getting here instead: Transport ›" |
| Parking | 4 | Estimate your stay (1,742 px) | Collapse | A sheet from its button; result = figure + one line; "What our sources say" → Sources |
| Parking | 5 | Car parks: cards with simulated space (3,129 px) | Merge | The table's "Space now" column (Demo) and per-car-park rows ("Getting to the terminal") |
| Parking | 6 | Where I parked (884 px) | Collapse | A sheet from its button; saves to My journey |
| Parking | 7 | What we have not verified | Move | Sources |
| Shops | 1 | Intro, eyebrow, chip "Lounges and rest" | Shorten | h1; lounges are in the pill and menu |
| Shops | 2 | Photo band | Remove | C7 |
| Shops | 3 | At a glance (94 / 120 / 208) | Remove | The segmented control shows the counts; one count (214) used everywhere |
| Shops | 4 | Directory, 214 tiles at once (28,177 px) | Keep, shorten | Logo wall; first 24 tiles and "Show all 214, A to Z" (a server-rendered link enhanced in place); terminal and sort in Filters; A–Z select on the phone |
| Shops | 5 | What the sources tell us (1,123 px) | Move | About this prototype, "Real and demonstration data" (coverage figures) |
| Outlet | 1 | Back link | Keep | |
| Outlet | 2 | Title and meta | Keep | |
| Outlet | 3 | Logo plate (239 px) | Shorten | 120 px |
| Outlet | 4 | Description with Official badge | Shorten | 2 lines; Official is the default |
| Outlet | 5 | Actions and device note | Keep | The device note lives on My journey |
| Outlet | 6 | Details with "Not published" rows | Shorten | Where and Hours; side of security already in the meta line |
| Outlet | 7 | Sources, open by default | Collapse | Closed |
| Outlet | 8 | More in the category | Keep | One row of 4 |
| Lounges | 1 | Intro | Shorten | h1 |
| Lounges | 2 | Photo band | Remove | C7 |
| Lounges | 3 | At a glance | Remove | The group headings carry the counts |
| Lounges | 4 | T1 after security (6) with access and price "Not published" | Keep, shorten | The single list; one sentence on access and prices at the top |
| Lounges | 5 | T1 location not confirmed (2) | Shorten | 2 rows |
| Lounges | 6 | T2 after security (1) | Keep | |
| Lounges | 7 | "Lounges and rest Malaysia Airports lists" (same lounges again) | Merge, remove | Its 2 extra names join the list |
| Lounges | 8 | Rest airside or landside? (861 px) | Move | Transit, "Long layover?" (KLIA); removed from Penang's lounges page (generic text) |
| Lounges | 9 | Not listed here | Move | Sources |
| Transit | 1 | Intro | Shorten | h1 "Changing planes at KLIA" |
| Transit | 2 | Photo band | Remove | C7 |
| Transit | 3 | Planner (with top summary) | Keep | The top summary goes (the result follows at once) |
| Transit | 4 | Your plan (status box, how we estimate) | Shorten | Verdict, 3 steps, one confirm line; status box removed (no status is known); "How we estimate" closed |
| Transit | 5 | Changing terminals (identical to Transport) | Remove | One conditional line "You change terminals. How ›" → Transport |
| Transit | 6 | With a long layover (lounge cards, leaving the airport) | Shorten | "Lounges and rest ›" and 2 rows |
| Transit | 7 | If your first flight is late | Shorten | One card and links |
| Transit | 8 | Legend | Remove | About this prototype `#labels` |

Penang, Kota Kinabalu and coming-soon pages (audit 2, 4.12 to 4.14):

| Page | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| Penang map | Published without a position (6,262 px, 40 "not published", 21 source toggles) | Move | "Not drawn on the plan (20)" in the list of places, closed; sources in the one disclosure |
| Penang facilities | 3 cards, "Not published yet", 13-place accordion | Merge | One list, as KLIA |
| Penang transport | Compare (2,561), Not covered (472), gaps | Shorten | Rows; "Driving? Parking ›"; gaps → Sources |
| Penang parking | Same 5 blocks as KLIA | As KLIA | |
| Penang lounges | At a glance; 2 lounges; generic explainer (17 % of the page); Not listed | Shorten | 2 rows; explainer removed here (kept once at KLIA transit); gaps → Sources |
| Penang, Langkawi, Subang transit | "No verified transfer information" + 2,247 px of generic content + legend | Shorten | The honest line, "Connecting at KLIA? ›", "If your first flight is late ›", "▸ Connections anywhere: the basics"; not a tile on those airports' indexes |
| Kuching, Kota Kinabalu transit | "What we know" + the same generic blocks | Shorten | Their one airport fact first (it becomes the tile value), the generic blocks closed |
| Kota Kinabalu map | Different short empty state (2,615 px) | Keep as the model | The one empty state for every coming-soon section |
| Coming soon | 1 Band | Remove | Pill |
| Coming soon | 2 Hero with 240 px photo, caption, credit | Shorten | h1 and "Not in this prototype yet." |
| Coming soon | 3 Not here yet | Remove | Repeats the hero |
| Coming soon | 4 What this page will show (roadmap) | Remove | Summarised once in About this prototype, "What production would need" |
| Coming soon | 5 Ready now for {airport} | Remove | The pill sheet lists the ready sections |
| Coming soon | 6 Where this page is ready (3 photo cards) | Shorten | "Ready at: KLIA, Penang, Kota Kinabalu" |
| Coming soon | 7 Where to check today | Keep | |

### 4.6 Help and notices (audit 3, sections 3 and 5)

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| HC1 | Hero | Shorten | h1 "Help"; no back link (logo and bar) |
| HC2 | "Call Malaysia Airports" card (2 numbers) | Shorten | One call row under the tiles (group line); the second number on the contact page |
| HC3 | Search help | Keep, move | Directly under the h1, fully on the first screen |
| HC4 | Common questions (6) | Merge | 4 become the topic tiles' answering lines; the refund and MDAC questions stay on their topic pages (Flights and delays; Terminals, which links the arriving and immigration guides) and in search |
| HC5 | Scam alert card | Remove | Scam alerts tile |
| HC6 | Browse by topic (11 tiles, 262 px each) | Keep, shorten, move | The index: 9 equal tiles at the top. "About this prototype" and "Privacy and your data" removed (footer pages; URLs redirect). Accessibility → Assistance tile (`/accessibility`) |
| HC7 | Who handles what (7 rows) | Remove | Each answer on its topic page starts with who handles it |
| HC8 | If it is not resolved | Move | `/help/feedback` |
| HC9 | Contact Malaysia Airports (5 channels) | Remove | The contact page; the Contact tile |
| HC10 | Official pages (5 links) | Move | Each link into its own topic |
| HC11 | Legend | Remove | About this prototype `#labels`, linked from Sources |
| T1 | Topic hero with eyebrow | Keep, shorten | No eyebrow |
| T2 | Who handles what (topic) | Merge | First line of each answer |
| T3 | Questions and answers | Keep | |
| T4 | Related pages | Shorten | One line |
| T5 | Legend (525 px) | Remove | About this prototype |
| T6 | Still need help? | Remove | Help menu (Contact), footer call line |
| T7 | Other help topics (546 px) | Remove | "‹ Help" (all topics on its first screen), the Help menu, the footer |
| HCT1 | Contact hero | Keep | |
| HCT2 | Channels (repeated h2, 3 "hours not published" lines) | Keep, shorten | The one contact page; adds the corporate office address and feedback site |
| HCT3 | Its single repeated question | Remove | Its answer is the page |
| HCT4 | Official pages | Merge | Into the channels |
| HCT5 | Legend | Remove | About this prototype |
| HCT6 | "Still need help? Official contacts" (circular) | Remove | It linked to a copy of this page |
| HCT7 | Other help topics | Remove | As T7 |
| NO1 | Notices hero | Shorten | One line |
| NO2 | Notice status counts | Remove | The list itself shows what is in effect |
| NO3 | Demo critical-alert example (392 px) | Shorten, move | 2 lines with the Demo tag, after the list (round 14 keeps it on this page) |
| NO4 | Filters | Collapse | Shown only above 10 notices |
| NO5 | Notices list (with the simulated-flights notice, the ended notice) | Keep, move up | At the top. The simulated-flights notice removed (a site disclaimer: every board's demo line and About this prototype carry it). The ended notice under "Past notices" |
| NO6 | Legend | Remove | About this prototype |

### 4.7 Travel guides (audit 3, section 4)

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| G1 | Hero with moving photo, Pause, 2-sentence lead, credit | Shorten | h1 and one line; no photo or Pause; the CC0 credit needs no attribution, the others are on `/credits` |
| G2 | Scope chips | Remove | 12 compact tiles scan without filters |
| G3–G5 | Guide cards (about 480 px each, placeholder art) | Shorten | Equal index tiles, no media |
| G6 | "Changing planes at KLIA?" promo | Keep as a tile | 12th tile → `/kul/transit` |
| G7 | "Your own timeline" promo | Remove | My journey: bottom bar, header, menu |
| G8 | "Something gone wrong?" promo | Remove | Help in the global navigation |
| G9 | Legend | Remove | About this prototype |
| D1 | Departing hero: photo, eyebrow, "6 steps", "Checked", credit | Shorten | h1 and line; "Checked 16 Nov 2026" in Sources; credit on `/credits` |
| D2 | On this page (3 chips) | Remove | 3 section headings are visible as you read |
| D3 | Before you leave home | Keep | |
| D4 | At the airport | Keep | Receives the extra detail of the 4 merged KLIA notes (for example the bus when the Aerotrain is closed) |
| D5 | At specific airports (11 notes, 394 px each, 4,530 px) | Merge, move, collapse | 4 KLIA notes merged into D4; 2 parking notes → KLIA and Penang parking pages; the rest closed by airport at natural height |
| D6 | Where this guide comes from | Keep | The one Sources list, numbered by step |
| D7 | Related guides (3 cards + help card, 1,788 px) | Shorten | 3 text links |
| D8 | Legend | Remove | About this prototype |
| GS1 | Security hero, "Applies to" | Shorten | As D1 |
| GS2 | On this page | Remove | As D2 |
| GS3 | Liquids (4 steps, "Applies to" 5 times) | Keep, shorten | "Applies to: International flights" once under the heading |
| GS4 | Power banks | Keep | |
| GS5 | At the checkpoint | Keep | |
| GS6 | Sources | Keep | As D6 |
| GS7 | Related guides | Shorten | 3 links |
| GS8 | Legend | Remove | About this prototype |

### 4.8 Corporate (audit 3, section 6)

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| Shared | Corporate sub-navigation (scrolls away) | Keep, make sticky | Phone "Sections ▾" sheet; desktop row; hidden row on the overview |
| Shared | "‹ Passenger site" | Remove | The global header is the passenger site |
| Shared | Disclaimer card on all 10 pages and 14 articles (CO8, AB11, BU5, CA6, CC5, GO5, LE5, NW5, ME4, AR5, SU5) | Remove | The concept banner and footer legal line say it on every page; "Malaysia Airports corporate website ↗" at the end of the local navigation |
| Shared | Eyebrow "Malaysia Airports corporate" | Remove | Repeats the local navigation |
| CO1 | Overview hero (moving photo, Pause, 2-sentence lead, credit) | Shorten | h1 and one line |
| CO2 | In numbers (4 stat cards) | Remove | Our airports ("How busy", one row) and the media centre statistics |
| CO3 | Vision and Brand promise | Remove | Corporate About (AB7) |
| CO4 | Who leads Malaysia Airports | Remove | Leadership tile and page |
| CO5 | Explore the company (9 tiles at y = 3,422) | Keep, move | The index, directly under the h1, compact equal tiles |
| CO6 | Latest news (3 cards) | Shorten | 3 rows |
| CO7 | "Travelling?" card | Remove | The global header and logo |
| AB1 | About hero | Shorten | h1 and line |
| AB2 | Jump chips (8) | Shorten | "On this page ▾", sticky, 6 items |
| AB3 | History (desktop: all 17 open; "Before 1992" box) | Collapse | Latest 4 open, 13 closed on both widths; the "Before 1992" box goes (the official site link stays in Sources) |
| AB4 | What Malaysia Airports does | Keep, shorten | |
| AB5 | Ownership (8 rows) | Shorten, collapse | 3 rows; 5 behind "Privatisation details" |
| AB6 | Leadership (2 portraits) | Remove | "Leadership ›" link; the Leadership page |
| AB7 | Vision and brand promise | Keep | Its only home |
| AB8–AB10 | Group companies, Operating Agreements, Recognition (open on desktop) | Collapse | Closed on both widths |
| BU1 | Business hero | Shorten | |
| BU2 | Fake vendor warning | Keep, shorten | 2 lines (where a supplier looks) |
| BU3 | 7 business areas with "Dedicated channel: Not published" | Shorten | 7 equal tiles; the 7 "Not published" rows and 2 "nothing further" entries removed (nothing to act on) |
| BU4 | Start a conversation (3 channel cards) | Shorten | "Contact ›" to the contact page |
| CA1 | Careers hero | Keep | |
| CA2 | Careers portal card | Keep | The page's one action |
| CA3 | Leaders on the careers portal | Remove | Leadership page |
| CA4 | Graduate programmes: not published | Remove | The portal (the CA2 link) is where they are listed |
| CA5 | Apply safely | Shorten | One line under CA2 |
| CC1–CC2 | Corporate contact hero and 6 channels | Merge | `/help/contact` (redirect) |
| CC3 | Corporate office address | Move | The contact page, `#company` |
| CC4 | Other enquiries (media "not published", investors, help card) | Shorten | Investors one line on the contact page; media box removed (no channel to give); help card removed (global header) |
| GO1 | Governance hero | Keep | |
| GO2 | 6 cards | Shorten | Whistleblowing and Anti-bribery kept; Ownership and Agreements as one-line links to About; Privacy card → footer Privacy; Scam card → Scam alerts topic |
| GO3 | Annual reports (38 links) | Collapse | 2023 open, 2014 to 2022 closed |
| GO4 | Company registration number (estimate, 1999) | Move | One line in Corporate About's Sources (an estimate dated 1999, not a visitor task) |
| LE1 | Leadership hero and chips | Keep | Chips become 2 tabs |
| LE2 | Board of Directors with 4-line source note | Keep | Source note → one line at the end |
| LE3 | Board committees (1,779 px) | Collapse | "▸ Board committees (7)" in the Board tab |
| LE4 | Management team (18) | Keep | Management tab |
| NW1 | Our airports hero | Shorten | |
| NW2 | How the network is organised (3 stat cards) | Shorten | One sentence and one source line; the list of 5 and the note kept |
| NW3 | How busy (4 stat cards) | Keep, shorten | One row of figures (its home, with the media centre) |
| NW4 | Building the network (nested fact cards) | Keep, flatten | 2 lines per project |
| ME1 | Media centre hero (5-line lead) | Shorten | One line |
| ME2 | Traffic statistics (14 rows, 2,354 px, first) | Move, collapse | After the news; latest 3 open, all 14 closed |
| ME3 | News cards (474 px each, 6,879 px) | Shorten | Compact rows at natural height; summaries, labels and sources on each article |
| AR1 | Article header and body | Keep | |
| AR2 | Airports in this story, second back link | Keep chips, remove link | "‹ Media centre" at the top |
| AR3 | Sources, open by default | Collapse | Closed |
| AR4 | More news (3 cards) | Shorten | 3 links |
| SU1 | Sustainability hero | Keep | |
| SU2 | Targets (3 fact cards) | Keep, shorten | 3 rows |
| SU3 | Accreditation table and "other airports not published" box | Keep table, remove box | Nothing to act on |
| SU4 | News (3 cards) | Shorten | "Sustainability news (3) ›" |


### 4.9 About, accessibility and legal (audit 3, sections 7 and 8)

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| AP1 | Hero | Keep | |
| AP2 | Jump chips (7) | Shorten | "On this page ▾", sticky |
| AP3 | What this is and is not | Keep | |
| AP4 | Real and demonstration data | Keep | Adds the shops coverage figures (from Shops 5) |
| AP5 | How facts were sourced, "The four labels" | Keep | The only definition of the labels (`#labels`), linked from every Sources disclosure |
| AP6 | Not verified, airport by airport (4,913 px) | Collapse | 6 closed rows (`#gaps-{code}`); receives AC5, car rental, Pangkor's unverified facts and the 9 pages' gap blocks |
| AP7 | What production would need | Collapse | Closed; summarises the coming-soon roadmap and receives the privacy production intentions (PR7) |
| AP8 | Accessibility and performance targets | Move | The accessibility statement |
| AP9 | Known limitations (7 cards) | Shorten | Bullets |
| — | (new) How it was built | Add | The one link to the design system |
| AC1 | Assistance hero and 6 chips | Keep, shorten | "On this page ▾", 4 items |
| AC2 | Ask for assistance, 4 contact cards, My needs | Keep, shorten, move | Airline and airport steps kept; cards → "Contact Malaysia Airports ›"; My needs → My journey |
| AC3 | Hidden disabilities | Shorten | 2 lines and the guide link |
| AC4 | Accessible facilities | Keep | |
| AC5 | Not published yet (paragraph also on About this prototype) | Remove | About this prototype, KLIA gaps |
| AC6 | Settings for this site | Keep | This is its page home; the menu row and panel open the same panel |
| AC7 | Accessibility statement (2,440 px) | Move | `/accessibility/statement` (new); footer "Accessibility statement" |
| AC8 | Legend | Remove | About this prototype |
| Credits | 47 photographs, 28 portraits, 4 videos, 51 logos, all open (34,573 px) | Collapse | Every group closed with its count; full attribution text kept in the HTML |
| PR1 | Privacy hero and 6 chips | Keep, shorten | "On this page ▾" |
| PR2 | In short (4 cards) | Shorten | 4 bullets |
| PR3 | Storage keys (1,352 px) | Collapse | Closed |
| PR4 | What the concierge sends (6 steps) | Shorten | 3 lines |
| PR5 | What we measure, toggle | Keep, shorten | Toggle kept |
| PR6 | Clear your data | Keep | |
| PR7 | Production privacy intentions (6 cards) | Move | About this prototype, "What production would need" (closed); Malaysia Airports' notice link kept |
| Terms | 9 clauses in a card | Keep | Card frame removed |
| Design system | Footer link on 153 pages | Remove the link | URL kept, `noindex` kept; one link from About this prototype |

### 4.10 Small print, by kind (all three audits)

| Kind | Today | Verdict | Now |
|---|---|---|---|
| Concept banner | Every page | Keep | Unchanged text |
| Alert strip demo text and Demo tag | Every page, 2 lines on the phone | Keep, shorten | One line on the phone; tag kept |
| Footer "What this prototype is" card | Every page | Remove | Banner, legal line, footer link |
| Trademark credit | Footer legal line | Keep | Unchanged |
| Corporate disclaimer card | 24 pages | Remove | Banner and legal line |
| "Official" tags | About 100 visible on the audited pages | Remove inline (decision D-1) | Official is the default, stated in every Sources disclosure |
| "Estimated", "Suggestion" tags | On facts and steps | Keep | Inline, short, 12 px weight 600 (round-14 floor) |
| "Demo" tags | Up to 5 ways on one hub | Keep once per surface | Board (sticky line), home preview line, flight status card, Flights tile value, parking "Space now" column, queue estimates, alert strip |
| "N sources" toggles | 211 (help/corporate area) + up to 14 per airport page | Merge | One "Sources and dates" per page, grouped by heading |
| "As of" / "Checked" / "Reported" dates | About 60 corporate + per card | Move | Into Sources, except dates that change a fact's meaning |
| Legends ("How to read this guidance", "How sure we are", "What the sources tell us") | About 26 pages | Remove | About this prototype `#labels` |
| "Not published / not verified" lines | 33 (help/corporate) + 90+ (airport pages) | Remove where nothing can be done; keep where it says who to ask, once per list | Gaps listed per airport on About this prototype |
| "Official unless marked otherwise" lines | Per section | Merge | One line in Sources |
| Gap blocks ("What we have not verified") | 9+ pages | Move | Sources link → About this prototype |
| Photo and video credits on heroes | 6 help/corporate heroes, every section band, the home and hub heroes | Move | `/credits`, linked from every footer (decision D-4 on CC BY-SA wording) |
| Visible video descriptions | 8 heroes | Remove visually | Kept as accessible text where a video remains (home) |
| Eyebrows | Most pages | Remove | |
| "This prototype cannot..." sentences in content | 4+ | Remove | Kept only on Careers ("Apply on the official portal"), where the action would otherwise look real |
| Leadership source notes (4 lines, twice) | Leadership | Shorten | One line at the end |
| "Searching departures across 21 airports", "Refreshes every 30 seconds", "A preview of the next 8 flights", picker helper, desktop tile descriptions | Home and section pages | Remove | Nothing actionable; "Updated hh:mm" kept on boards |

### 4.11 Completeness check: every page and where it is reached

| Page (route) | Reached from after the change |
|---|---|
| `/` | Logo, bottom bar Home |
| `/flights` | Flights group ("Flights at all 21 airports"), bottom bar Flights when no airport is chosen, home Flights tile (no airport), footer |
| `/map`, `/facilities`, `/shop-dine`, `/lounges`, `/transport`, `/parking` | Airport group items when no airport is chosen, home tiles when no airport is chosen, footer Airport column (when no airport is chosen) |
| `/airports` | Pill ("All 39 airports" in the chooser and sheet), Airport group, home "All 39 airports ›", footer Airports column, corporate Our airports |
| `/airports/not-published` | Redirect only (unchanged) |
| `/{a}` (39 indexes) | Choosing in the pill, pill sheet "Overview", Airport group "Overview", "‹ {airport}" on its pages, `/airports`, footer (main airports) |
| `/{a}/flights` (21 ready) | Bottom bar Flights, Flights group, airport index tile, pill sheet, home "All flights ›", footer |
| `/{a}/flights/{id}` | Board rows, home "Departing next" rows, My journey (saved), search |
| `/{a}/map`, `/facilities`, `/shop-dine`, `/lounges`, `/transit`, `/transport`, `/parking` (ready) | Airport index tile, pill sheet, Airport group, home tiles (airport chosen), footer Airport column, search |
| `/{a}/shop-dine/{outlet}` (8) | Directory tiles, search, map places list, "More in" rows |
| `/{a}/{section}` not ready (coming soon) | "Not yet here" line on the index, pill sheet and menu; the national pickers' "Not yet at..." list; search; direct URL |
| `/journey` | Bottom bar, header icon, Flights group, footer |
| `/search` | Palette "See all results", footer |
| `/concierge` | Help group, palette first quick link, panel "Open full page", footer |
| `/offline` | Footer Help column (its first link anywhere) |
| `/notices` | Alert strip "Details", Help group, home tile, airport index tile and pill sheet, footer |
| `/help` | Help group, home tile, every topic's back link, footer |
| `/help/{flights, baggage, lost-property, terminals, parking-transport, feedback, scams}` | Help centre first screen, Help group (5 by name, all 7 in the phone list), footer (all 7), search |
| `/help/contact` | Help group, Help tile, corporate local navigation "Contact", footer (Help and Malaysia Airports columns), every "Contact ›" link |
| `/help/about-this-site`, `/help/privacy`, `/help/accessibility`, `/corporate/contact` | Redirect to `/about-this-prototype`, `/privacy`, `/accessibility`, `/help/contact#company` |
| `/accessibility` | Help group, Help tile "Assistance", footer |
| `/accessibility/statement` (new) | Footer, Assistance page, About this prototype |
| `/guides` and 11 guides | Travel guides group (all by name), home tile, guides index, footer (all), flight detail step 1 (departing), help topic "Related" lines |
| `/corporate` and 9 sections | "More from Malaysia Airports" (menu panel row: 5 named; phone list: all 10), corporate index tiles, sticky corporate local navigation, footer Malaysia Airports column (all 10) |
| `/corporate/news/{slug}` (14) | Media centre list, corporate index "Latest news", article "More news", sustainability link, search |
| `/about-this-prototype` | Concept banner, "More from" row and list, footer, every Sources disclosure |
| `/privacy`, `/terms`, `/credits` | Footer About this site column; privacy also from the concierge panel |
| `/design-system` | About this prototype "How it was built"; direct URL |

**Nothing is deleted outright except copies, statements of absence that offer no action, promo cards that point to places already in the navigation, and one bug (Pangkor's empty section).** Every fact that was on a removed block is on a named page, in a disclosure, or on About this prototype.

---
## 5. What stays from round 14, and how it fits

| Round-14 decision | Stays | How it fits the index |
|---|---|---|
| **Alert strip** (critical only, above the banner, server-rendered, not dismissible, octagon, "Details ›" to `/notices#id`, never clamped) | All of it | The only change is a short phone text for the **demonstration** alert ("Example only"), so the example costs 44 px instead of 57 px. The strip remains the single place where something urgent appears; the home notice card, the hub's "Services now" and status line provenance go, so there is one notice slot, as the round-14 spec intended ("the same alert is never shown twice on the first screen"). Notices page: the example sits after the real notices |
| **Typography** (system SF / Inter, 600 headings with tight tracking, 17 px body, 14 secondary, 12 caption, at most 8 sizes per page) | All of it | The index needs few sizes: display-xl (home h1), display-lg/md (page h1, section h2), title-sm 17/600 (tile titles, menu items), body 17 (menu items, rows), body-sm 14 (tile values, group headings), caption 12 (Demo, Estimate tags only). The phone Menu's 28 px group titles are display-md. Most pages drop to 5 or 6 sizes. Removing eyebrows and 12 px runs (22 on today's desktop home first screen) is the main typographic gain |
| **Proportion** (equal boxes in listed grids, reserved slots in `lh`, `grid-auto-rows: 1fr`, nothing clamped) | All of it, plus one limit | The index tile **is** the proportion rule: every hub is one grid of equal tiles. The limit: equal heights apply only when a grid has two or more columns. One-column lists (guide airport notes, news rows, lounge rows) take their natural height. That fixes the 394 px notes and 474 px news cards audit 3 found, without breaking any multi-column grid |
| **Logo board and seamless flight board** (one DOM row per flight, airline marks on white plates, 64 / 92 px rows, the whole day 30 rows at a time, sticky dividers, frozen order, demo label on every scrolled view) | All of it | The board page is the model "answer first" page and is unchanged apart from the Filter button and a one-line header. The home keeps one 5-row preview with logos (the showpiece for the pitch). The hub preview and the desktop "Departing now" card go, so the board is no longer shown 3 times |
| **Logo-wall directory** (uniform 3:2 tiles, A–Z groups, filters, search, outlet pages, lounges on the same tile) | All of it | The wall opens with its first 24 tiles and "Show all 214, A to Z" instead of rendering 214 at once; it still works without JavaScript (the link is server-rendered). Lounges keep the shared tile on their list |
| **Motion** (`motion@14.14.0`, Reveal for content below the fold, `LazyMotion` on the board and directory, nothing visible at first paint hidden, both reduced-motion settings make everything static, no page transitions) | All of it | New uses, all inside `src/lib/motion/**`: index tiles below the fold settle in with Reveal (8 px rise, 40 ms stagger across a row, at most 6 staggered); the desktop index panel fades and drops 8 px in 180 ms; the phone Menu's level 2 slides along x in 240 ms; sheets rise with the existing dialog transition. With reduced motion every one of these is instant, and focus moves to the new heading so nothing depends on the movement |
| **Logos and credits** (public-domain marks, credits section in both languages) | All of it | `/credits` gains the hero credits that leave the pages, each group closed with its count |
| Round 11 video heroes | **Changed** (decision D-2) | Video stays on the home hero only (one Pause control). Hubs show the video's poster frame as a still; section, guide and corporate pages show no hero image. Calmer, fewer bytes, 7 fewer Pause buttons |

---

## 6. Risks

### 6.1 Accessibility (WCAG 2.2 AA must hold)

| Risk | Mitigation |
|---|---|
| A panel opened by 4 buttons is unusual. Using ARIA `menu` would be wrong for site navigation | Disclosure navigation, not `role="menu"`: each group word is a `<button aria-expanded aria-controls="site-index">`; the panel is a `<nav aria-label="Site index">` placed right after the header in the DOM; opening moves focus to the chosen column's heading; Tab runs through columns in reading order; Escape closes and returns focus to the button; no focus trap on the desktop. Hover opens only after 150 ms and never on touch; a click always toggles. Same 4 buttons on every page (3.2.3 consistent navigation) |
| Hover menus can be dismissed by accident or hide content (1.4.13) | The panel stays open while the pointer is over it or over the buttons, with a 300 ms grace when it leaves; it can be closed with Escape without moving the pointer |
| The pill now does two jobs | Its accessible name states the job in each state ("Choose an airport" / "KLIA Terminal 1: sections and change airport"); the sheet's heading is the airport's name; "Change airport" is a labelled button |
| Content in closed disclosures | Native `<details>`, so it is in the HTML, announced as collapsed, keyboard operable and found by the browser's find-in-page (Chromium opens matching `<details>`). Nothing a passenger needs to act on is closed: answers stay open, reference is closed |
| Tiles carry their meaning in a value line | Title and value inside one link; Demo or Estimate words are text, not colour only; tile borders in forced colours and high contrast; targets at least 112 px tall |
| Client-updated tile values (next departure) | Same reserved slot, no layout shift; no `aria-live` (it is not urgent); the static text is meaningful on its own |
| Removing desktop breadcrumbs | One visible back link on every depth-2 page; breadcrumb JSON-LD kept; the pill and menu give the rest |
| Reflow at 200 % and 400 % zoom, 125 % text | The 4-column panel reflows to 2 and then to the phone Menu below 1,024 CSS px; tiles go from 4 to 2 columns; the 2-line value slot grows in `lh` with text size |
| Reduced motion | All new motion is instant under both settings; the drill-in moves focus to the level-2 heading so screen-reader and keyboard users are oriented without the slide |
| Video description removed from view | Kept as accessible text for the one remaining video; Pause stays (2.2.2) |

### 6.2 Both languages

| Risk | Mitigation |
|---|---|
| Malay labels are longer (about 6 % taller pages today; "Ruang menunggu (lounge)", "Imigresen dan kastam", "Gambaran keseluruhan") | Designed in Malay first: 4 short group labels ("Penerbangan, Lapangan terbang, Panduan, Bantuan"), tile titles with a 2-line slot, value lines with 2 lines reserved. The desktop navigation fits down to about 1,000 px in Malay. Check every index at 390 px with 125 % text in Malay before English |
| "Overview" in Malay ("Gambaran keseluruhan") took half the hub tab strip | No tab strip any more; in the pill sheet it is one tile of half the width, on 2 lines if needed |
| New strings | About 60 new keys (group names and previews, tile values, "Not yet at {airport}", "Sources and dates", "Everything at {airport}", the short demo alert text). Same keys in both languages, enforced by TypeScript; Malay marked as a draft for a native editor, as elsewhere |
| Label clash "Rancang perjalanan" / "Perjalanan" | "Travel guides" / "Panduan perjalanan" ("Panduan" in the navigation) |
| Value lines with numbers and money | Formatted by the existing locale helpers (RM, dates, times) |

### 6.3 Honesty labels and simulated data

| Risk | Mitigation |
|---|---|
| **Making "Official" the untagged default changes the round-14 must-keep "provenance tags stay"** | Owner decision **D-1**. Every non-official fact keeps its inline tag (Estimate, Suggestion, Demo), and every Sources disclosure opens with "Everything on this page is official unless marked". If the owner declines, the Official tags return on detail pages only (never on tiles or menus), and the rest of the proposal is unchanged |
| A live demo value on a tile could be read as real | The Demo tag is part of the value line in both the server and client states (Flights tile; the parking "Space now" column) |
| Removing "Not published" lines could read as hiding gaps | Each page's Sources disclosure links "What we have not checked at {airport}"; About this prototype keeps every gap, per airport; where a gap changes what a passenger does, one line stays ("Toilets: ask at an information counter") |
| The demo alert's short phone text ("Example only") says less | It keeps "Alert", "Example only" and the Demo tag, and "Details" opens the notices page's full example; the long text stays on wider screens. Real alerts are never shortened |
| Demonstration labels must stay on every view that shows simulated data | Kept on: the board (sticky line), the home preview, the flight status card, queue estimates, the Flights tile, the parking space column, the alert strip. The site-disclaimer notice "Flight information is simulated" leaves the notice list, because each of those surfaces labels itself |
| Concept banner and trademark credit | Unchanged text and placement |
| Credits leave the heroes (CC BY-SA attribution) | Decision **D-4**: a credits page linked from the footer of every page is the usual practice and is what audits 1 and 3 recommend; if the owner wants visible attribution on the home video, a 12 px "Credits" link sits beside its Pause button (one extra choice) |

### 6.4 The pitch (MAHB must see a calm, premium site that is still complete)

| Risk | Mitigation |
|---|---|
| Hubs that are only tiles may look thin, as if content were missing | The tiles carry real values (fares, counts, the next departure), so depth shows on the hub itself; the index panel shows the breadth of about 45 destinations in one view; the detail pages keep their full content. Suggested pitch path: open the desktop menu first ("the whole site in one panel"), then the KLIA index, then the board |
| Removing show-pieces (hub video, concierge button, journey sample, mode tabs) | The home video, the logo board, the logo wall, the floor plan and the concierge (in Help and search) stay; the journey timeline is shown on a real flight detail instead of a sample |
| The national pickers look like a step backwards | They are one screen and open only when no airport is chosen; the default demo path chooses KLIA first |
| Test churn and scope | Many Playwright specs assert removed blocks (hub tiles, tabs, home sections, footer links, legends). Plan the build in two streams that touch disjoint files: (A) shell, menu, pill sheet, footer, home, help, guides, corporate, legal; (B) airport index and sections, pickers, `/airports`. Update the specs with each change, as in round 14 |
| Static-shell rules | Tile values are computed at build time from the content modules; the only clock-dependent ones (next departure, notice state) use client leaves with reserved slots, as the alert strip already does |
| Performance | The index panel adds about 45 links and the footer about 80 to every page's HTML (a few KB); removing 7 hero videos, 214 initial directory tiles and thousands of pixels of repeated content should cut bytes and LCP. Measure first-load JS and CLS (≤ 0.01) as in round 14 |
| Search engines and old links | Collapsed content stays in the HTML; the 4 folded pages answer 308; the sitemap drops them and adds `/accessibility/statement` |

### 6.5 Decisions for the owner

| # | Decision | Recommendation |
|---|---|---|
| D-1 | "Official" becomes the untagged default; Estimated, Suggestion and Demo stay inline | Yes |
| D-2 | Video only on the home hero; stills on hubs; no hero images on section, guide and corporate pages | Yes |
| D-3 | Demo alert on every page (round 14) or on the home page and notices only | Every page for the pitch, one line on the phone; switchable by the existing `MA_DEMO_ALERT` variable extended with a `home` value |
| D-4 | Media credits only on `/credits` (linked from every footer) | Yes, unless the owner wants a visible "Credits" link on the home video |
| D-5 | Concierge leaves the header (Help group, first in search) | Yes; restore the header button if the concierge is a headline of the pitch |
| D-6 | The 7 national pages stay as one-screen pickers rather than merging into 4 | Yes (3.5.1) |

---

## 7. Targets to measure on the build

| Check | Target |
|---|---|
| Home height, phone (EN / MS) | ≤ 4,000 / ≤ 4,300 px |
| Every hub (airport index, Help, Travel guides, Corporate), phone | ≤ 2,000 px |
| Every detail page, phone, on load | ≤ 5,000 px (the board and "Show all" directory grow on request) |
| Phone footer, folded | ≤ 700 px |
| First-screen choices, home | ≤ 11 phone, ≤ 14 desktop |
| First screen of every hub shows its first tiles | Phone and desktop, both languages |
| Every destination in the site tree is named in the menu (panel or phone level 2) or the footer | 100 % |
| Taps from home to any page | ≤ 4 phone, ≤ 3 desktop |
| Every section of the chosen airport from any page | 2 taps on the phone |
| Desktop navigation without the menu button | Down to 1,024 px in Malay |
| Demo tag on every simulated surface; concept banner and trademark credit unchanged | 100 % |
| axe violations on the round-14 page list plus the new menu, pill sheet and footer states | 0 |
| CLS on the CLS-tested pages, type sizes per page | ≤ 0.01; ≤ 8 sizes |
| Reduced motion (system and site setting) | All new motion static |
