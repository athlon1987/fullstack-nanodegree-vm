# Round 15: design and build spec (calm structure)

Date: 13 December 2026. Author: lead designer, round 15. Status: ready for build, revised after two
critiques (section 10 lists what changed and what was rejected, with reasons). Nothing in it is
measured on the new build yet: every "today" figure comes from the three round-15 audits (measured on
HEAD `93494fd`, port 3702); every "target" is a binding budget (section 1); every other future
figure is an estimate and is marked "≈".
Readers: the engineers of streams S0, A, B and C (section 7), then the independent reviewers
(section 8 is what they check).

Before writing code, every stream reads `AGENTS.md` (this Next.js 16 differs from older versions),
the guides in `node_modules/next/dist/docs/` that its step touches, and
`docs/engineering/next16-notes.md`.

**What the owner said, after looking at round 14 live:**

> "While it looks good to be exhaustive, the web feels so busy, like there are just too much info i
> dont really know where to navigate, hence why i requested for apple type web design. 1. Really
> remove what is unnecessary 2. Think through where a customer might press and get at a glance of all
> the sections first before making the next choice rather than dumping everything upfront 3. It still
> has to be complete nonetheless"

**Inputs.**

- The three audits: `docs/design/round15/audit-shell-home.md` ("SH"), `audit-airport.md` ("AP") and
  `audit-help-corp.md` ("HC"), with their screenshots and data under
  `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/`.
- The three proposals: `proposal-a.md` (an Apple product-site structure), `proposal-b.md` (task-first)
  and `proposal-c.md` (a glance index with ruthless cuts).
- The two judges' verdicts. Both chose **A**. Both grafted ideas from B and C and rejected others.
  This spec starts from A, takes the grafts the judges agreed on, drops what they rejected, and
  decides where they disagreed (section 0.3).
- Two critiques of the first draft of this spec (section 10).
- `docs/design/round14-spec.md` and `docs/design/design-system.md`. Round 14's decisions stay unless
  section 6 says otherwise.
- The code at HEAD `93494fd`, read for this spec where a rule depends on it (cited by path).

**What the reference sites could not show.** apple.com, uniqlo.com and the Premium Outlets sites are
not reachable from this network. The Apple patterns used here are the well-known ones, described in
words, not copied: a short global nav whose menus open to show every item of a category at a glance;
a sticky local nav per product with very few items; one idea per full-width screen; a large headline
with one line and one or two links; equal tiles; generous space; little small print up front; and a
footer that is the complete directory of the site. No Apple layout, wording, asset or code is
reproduced.

Requirement IDs (`BU-`, `NV-`, `LN-`, `PG-`, `HO-`, `RT-`) are used by the build plan and the tests.
"Must" is binding; "should" may be dropped with a written reason in the stream's fix log.

---

## 0. The owner's words, the decisions, and how each point is met

### 0.1 How each point is met

| Owner's point | What this round does | Where | Proven by |
|---|---|---|---|
| "the web feels so busy … too much info" | Every page type gets its own length budget, set at the estimate plus 15 %: the phone home falls from 10,422 px to at most 3,300; the KLIA hub from 9,591 to at most 2,800; the phone footer from 1,818 to at most 700. At most one line of small print per screen. No block appears twice on a page. The demonstration alert leaves every page but the home and the notices page (real critical alerts still show everywhere). | 1, 2.1 | BU-T1 to BU-T13 |
| "i dont really know where to navigate" | One navigation system, the same on every page: 4 global menus that open to name every destination, a sticky local nav with a labelled **Sections** button on airport and corporate pages, the unchanged phone bottom bar, and a footer that names every page type and the index that lists the rest. Every destination has one label and one home menu, and the sections appear in one order on every surface. | 2 | NV-T1 to NV-T10, LN-T1 to LN-T6 |
| "apple type web design" | Apple's structure (not its look-alike): short global nav with at-a-glance menus; a product-style local nav per airport; one idea per screen; equal tiles; the footer as directory. Round 14's Apple-like type stays. | 2, 3, 6 | W-T1 (visual review) |
| 1. "Really remove what is unnecessary" | Every audited block has a verdict (section 4). Removed outright: copies, statements of absence that offer no action, promo cards that point to places already in the navigation, legends, photo bands, the corporate disclaimer card, the mode tabs, the duplicated tile sets, menu cross-references. Nothing a passenger needs is deleted: every block that names a new home is checked there. | 3, 4, 5 | CM-T5, CM-T8, HO-T6 |
| 2. "get at a glance of all the sections first before making the next choice" | Every level opens by showing its complete set before any content: the home's first phone screen shows its sections as one 3 × 3 grid; each airport hub's first screen shows all of that airport's sections; the Sections panel shows the same list on every airport page; each global menu names every item of its category; Help, Travel guides and Corporate open on their full topic grids. Nothing is behind a swipe. | 2, 3 | BU-T2, LN-T2, PG-T1 to PG-T3 |
| 3. "It still has to be complete nonetheless" | The site tree (section 2.9) is one data module that the menus, the footer, the Sections panel and a completeness test all read. Every page is at most 4 taps from home on a phone and 3 clicks on desktop. Every URL that answers today still answers (4 new 308 redirects, no 404), every anchor that redirects and search results depend on survives, and every fact record at HEAD is still in some page's HTML. | 2.9, 2.10, 4 | CM-T1 to CM-T8 |

### 0.2 Decisions at a glance

| Area | Decision |
|---|---|
| Global nav | 4 menus: **Flights, At the airport, Travel guides, Help** (Malay: Penerbangan, Di lapangan terbang, Panduan perjalanan, Bantuan), then the airport button, Search and My journey. BM / EN moves into the concept-banner row. The 6 plain links, the 3 utility links and the concierge icon leave the header. The full bar shows from 60 rem in English and 70 rem in Malay (measured label widths, proposal A 2.1). On airport pages the airport button becomes a quiet **Change** control, because the local nav carries the airport. |
| Menus | Disclosure buttons, not ARIA menus. Each opens its own full-width panel of 2 or 3 columns that names every destination of that category; the first column is in large type (Apple's "Explore" column). Help ends with "More from Malaysia Airports" (the company overview and its 8 pages). Every item is a link. Items never disappear: with an airport chosen, an offered item points into it and any other keeps its national link, so the panels never change shape. No cross-references. |
| Airport context | Choosing an airport always takes you there (same section on a section page, otherwise the hub). KLIA is one choice ("KLIA · Terminals 1 and 2"); the terminal defaults to All and is set on the pages where it matters (board, map, directory). With no airport chosen, section links go to the national pickers (the 7 of today plus a new one for Transit), each a one-screen airport picker; a section offered at only one airport (Shops and food today) links straight to it. |
| Airport local nav | One sticky bar replaces the airport band and the 9-pill tab strip: airport name (to the hub), **Sections**, and on desktop a **Flights** pill. Sections opens every offered section of that airport as a grid, plus "Meeting someone at {airport}" where that page exists: the same list as the hub's grid, on every airport page, hub and flight detail included. On airport and corporate pages the global header scrolls away and returns when the reader scrolls up. |
| Show only what exists | Inside an airport (hub grid, Sections panel) a section appears only where it holds facts about that airport. Transit is offered where the airport has a transfer fact: an inter-terminal option, or a transit or immigration note, which is what the transit page shows today (KUL, BKI, KCH); Penang, Langkawi and Subang lose their Transit tile. Missing sections are named once, as plain text on the hub. Coming-soon URLs keep answering (noindex, out of the sitemap, not linked by navigation). |
| One order, one label | Sections appear in one display order everywhere: Flights · Terminal map, Facilities, Shops and food, Lounges, Transit · Transport, Parking. Every destination has one label, and every label one destination ("Delayed or damaged bags" and "Packing and bags" end the two "Baggage" pages; section h1s are the section's label). |
| Home | Screen 1: the flight field and a 3 × 3 grid of 9 equal tiles (Flights, Terminal map, Facilities, Shops and food, Lounges, Transport, Parking, Travel guides, Help), all on the first phone screen with about 97 px to spare. Screen 2: departures at KLIA, or at the chosen airport (5 rows, one Demo label). Screen 3: choose your airport (6 tiles). Then the footer. Nothing else. |
| Airport hub | Title, then the grid of all offered sections and the Meeting row (first screen), next departures (5 rows), "Good to know at KLIA" (at most 3 one-line facts, each its own link, with its tag), "About KLIA" (closed). Flights-only and directory-only airports get shorter templates. |
| Section pages | Local nav, h1 equal to the section's label, the answer or tool first, then rows that open for details, then one "Sources and dates" disclosure. At most 6 visible headed blocks. No photo band, eyebrow, legend, gap block or repeated warning. |
| Footer | The complete directory: 6 columns that name every page type, and the index that lists the rest (hubs, outlets, news). `/offline` gets its first link. On phones each column is a heading that opens on tap (≤ 700 px closed), and every footer link is also in the phone Menu (Search through the bar). The design-system link leaves it. |
| Honesty | Concept banner and trademark credit unchanged. One Demo label per simulated surface. Official, Estimated and Suggestion tags stay on facts where the facts live. Sources move into one disclosure per page; label definitions and gaps have one home (About this prototype). Every CC BY and CC BY-SA asset on a page is credited at its end. |
| Alert strip | Round 14's strip stays, and a real critical alert shows on every page in every setting. The demonstration shows on the home and notices pages by default (`MA_DEMO_ALERT=home`, D-1; `on` restores every page) and says what the strip is for: "Critical alerts show here." / "Amaran kritikal di sini." on phones, one 44 px line. |
| Shops | The round-14 logo wall stays. The first view shows 24 tiles; "Show all 214" reveals the rest, which are already in the static HTML (`hidden="until-found"`), so it works without JavaScript and keeps the page fully static. Category sits beside Kind; a new **Area** filter (for example "Satellite Building, C gates"). |
| Routes | 3 new route files (`/[lang]/accessibility/statement`, `/[lang]/[airport]/meeting` for 3 airports, `/[lang]/transit`, the Transit picker). 4 new 308 redirects: `/help/about-this-site`, `/help/privacy`, `/help/accessibility`, `/corporate/contact`. Every other URL is unchanged. |

### 0.3 Where the judges disagreed, and what this spec decides

| # | Question | Judge 1 | Judge 2 | Decision and why |
|---|---|---|---|---|
| J1 | What a menu or grid item does when no airport is chosen | Accepted A's filtered chooser dialog | Rejected it: one link, two behaviours, client-only; use C's one-screen national pickers | **National pickers, by plain link.** One behaviour, server-rendered, works without JavaScript, testable, and every menu name has a landing page named after it. It costs one page load to a page that is one screen long. The pickers already exist (they become short); Transit gains one (`/transit`), so no link named Transit lands on Facilities as it does today (`SECTION_HUBS.transit = '/facilities'`). Where only one airport offers a section, the link skips the picker. |
| J2 | Answer lines on hub tiles | Wanted C's answering line on every hub tile, replacing A's story screens | Rejected answer lines site-wide (a large bilingual and provenance surface); keep A's icon tiles and answers on story screens | **Tiles carry an icon and a name only, everywhere.** A 3 × 3 grid at 390 px has no room for a second line and still fits the first screen; a glance must be a glance. The answers judge 1 wanted go into **one** short block per airport hub, "Good to know at KLIA" (at most 3 rows, each one fact with its tag, the fact itself the link), which replaces A's three story screens and two half tiles. The facts appear once, the hub stays under 2,800 px, and the data surface is 3 rows per airport, not 9 per tile set. Help uses its existing "Common questions" list, whose first row answers delays. |
| J3 | Where the demonstration alert shows by default | Home and notices only (B's D1) | Every page, as the owner decided in round 14; home-only as an option | **Home and notices pages by default; every page as the owner's switch** (D-1). Changed after critique: on about 300 pages a red strip announcing nothing was the loudest busy element left, and it kept phone chrome near today's. What the owner asked for in round 14 was "an alert strip at the top for anything critical", and that stays exactly: a real critical alert shows on every page in every setting. The demonstration says what the strip is for. `MA_DEMO_ALERT=on` restores round 14's every-page demonstration with no code change. |
| J4 | "Show all 214" in the shops directory | A server-rendered `?all=1` link | Rejected `?all=1`: the page is `ensureStatic = 'navigation'` (`src/app/[lang]/[airport]/shop-dine/page.tsx:29`), so reading `searchParams` would break the static render | **All 214 tiles stay in the static HTML; tiles 25 and on sit in a `hidden="until-found"` group** marked `data-reveal-group` that "Show all 214" reveals. A–Z letters stay anchors (fragment navigation and find-in-page reveal `until-found` content where the browser supports it), and with scripting off a `@media (scripting: none)` rule for `[data-reveal-group]`, written by S0 into `src/app/globals.css` (7.3), shows the whole group, so it works without JavaScript in every browser and search engines see everything. |
| J5 | Official tags on tiles | Dropping them on tiles is fine | Dropping Official anywhere reverses round-14 must-keep "provenance tags stay" | **Tiles state no facts, so they carry no tags.** Every fact shown outside its page (Good-to-know rows, meeting rows, picker values that are facts) carries its own tag, Official included. Counts of what this site lists ("214 shops and restaurants", "7 levels") are not claims about the world and carry no tag. C's D-1 (Official untagged) is rejected. |
| J6 | A "Meeting someone" page | Add one per airport that has the content (from B) | Rejected B's task hubs as a structure (no specific ruling on this page) | **Add it, as one ordinary page, not a hub system:** `/[lang]/[airport]/meeting` at KUL, PEN and BKI only (6 pages). It closes the one task A and C both fail (the judges' task 8), reads only existing content modules, and is not added to the section registry (`AIRPORT_SECTION_IDS` stays as it is). Any other airport's `/meeting` answers the designed 404 and is never linked. |
| J7 | A's home screens 5 and 6 ("Know before you go", the two half tiles) | Rejected: they rebuild length | Silent | **Removed.** Travel guides becomes a tile in the home grid; My journey is in the bottom bar, the header and the Flights menu; Help is a tile. |
| J8 | Sources: one disclosure per h2 section (A) or per page (C) | Silent | One per page, grouped by the page's own headings (from C) | **One per page**, grouped by heading, with "What the labels mean" and "What we have not checked at {airport}" inside it. A date that changes a fact's meaning stays beside the fact. |

Both judges agreed, and this spec follows them, on: per-category menus (not C's one shared panel);
a sticky local nav with a labelled Sections button (not C's pill as the only way to sections); the
section grid on the home's first screen (not C's hero-only first screen); Transit stays a section;
no task-first global nav, no task hubs, no redirects of the national pages; C's measurable targets as
acceptance criteria; a stream split on disjoint files; `/corporate/contact` and `/help/accessibility`
redirect; and Official tags stay.

---
## 1. Principles and hard budgets

### 1.1 Principles

| # | Principle | In practice | Owner's point |
|---|---|---|---|
| P1 | **Four doors, then everything.** | The global nav has 4 menus. Each opens to name every item of its category. Each destination has exactly one home menu and no cross-references in other menus. | 2, 3 |
| P2 | **A glance before a choice.** | Every level opens with its complete set as one group of equal tiles or rows, before any content: home grid, airport hub grid, Sections panel, menus, Help topics, Travel guides, corporate sections, footer. | 2 |
| P3 | **One idea per screen.** | Below the first screen, a screen is one headline, at most one line and one or two links, or one tool, or one list. No eyebrow, no lead paragraph, no second card group, no legend. | 1 |
| P4 | **Airports are products.** | Each airport: one hub, one sticky local nav (name, Sections, Flights), every section one tap down. | 2 |
| P5 | **The page is the answer.** | A section page opens with what the passenger came for: the board, the fare, the plan, the price table, the list. Details, sources and estimates open on a tap. | 1, 2 |
| P6 | **Say it once.** | Each contact list, disclaimer, legend, warning, figure and index has one home and appears once there; elsewhere it is a link. | 1 |
| P7 | **Show only what exists, and never move the doors.** | Inside an airport (hub grid, Sections panel) no tile leads to a page without facts about that airport; missing sections are named once, as plain text on the hub. Network surfaces (menus, home grid, footer) never drop an item: a section the chosen airport lacks keeps its national link. | 1, 2, 3 |
| P8 | **Honest without noise.** | Concept banner and trademark credit unchanged; one Demo label per simulated surface; provenance tags stay on facts; sources in one disclosure per page; definitions and gaps on one page (section 5). | 1 (within the rules) |
| P9 | **Complete by construction.** | One site-tree module drives the menus, the phone Menu, the footer, the Sections panel, the hub grids and the pickers; a test proves every page is in it and within the tap budget (2.9, CM-T1). | 3 |
| P10 | **Malay first.** | Every bar, menu column and tile is sized from the Malay labels; each component reserves the same number of lines in both languages. | 3 |
| P11 | **One order, one label.** | Sections are listed in one display order on every surface. Every destination has one label and every label one destination; an h1 is its destination's label. Three fixed exceptions: an index may also be linked in the form "All {label}" (All travel guides, All 39 airports) and the Flights picker as "Find a flight" (its first block); a hub's h1 is the place's full name ("Kuala Lumpur International Airport", "Malaysia Airports"); a local nav's name is the place ("KLIA", "Malaysia Airports"). | 2 |

### 1.2 Budgets (binding)

All budgets are measured on a production build (`next build && next start`), Chromium, light theme,
reduced motion on (so reveals hide nothing), at **390 × 844** (`isMobile`, `hasTouch`) and **1440 ×
900**, in English and Malay, with **no airport chosen** and again with **KLIA chosen** (storage set
before load), `MA_DEMO_ALERT` unset (its default, `home`). Every menu, sheet and panel is closed
unless a check says otherwise. The script is `scripts/qa/round15-budgets.mjs` (new, stream S0,
section 7), which ports auditor 1's counting rules from `scratchpad/r15/audit-shell-home/measure.js`
into the repository.

**Counting rules (from audit 1, so today's figures compare, with three additions marked new).**

- A **choice** is a distinct destination or control: links count once per path (same path = one
  choice; **new:** a fragment does not make a path distinct), inputs once per name, buttons once per
  label. Hidden, `inert`, `aria-hidden` and 1 × 1 elements do not count; the skip link does not count.
  - **Lead amendment L-2 (2026-12-14):** a search or ask field and its own submit button count as
    **one** choice, on every page (the submit of a form keyed as the form's text field).
  - **Round 15 verify (V2-04, counting clarified):** a radio or checkbox switch counts **once per
    visible option** (Parking's stay, Facilities' side, the map's levels, the Leadership tabs), whether
    or not its inputs carry a `value` attribute; "inputs once per name" applies to text fields.
- The **first screen** is the window at scroll 0. A choice counts if its box overlaps it. The phone
  bottom bar counts.
  - **Lead amendment L-1 (2026-12-14):** no first-screen spacers (no box of `<main>` carries a
    viewport-based minimum height to push the next block, or the footer, below the fold; the next block
    follows at the normal block gap and its heading may show on the first screen). A choice counts only
    when **at least half of its box** is inside the first screen and above the phone's bottom bar (a
    block that only peeks is not counted); the bar's own items count as before. If a page still overruns,
    change the page (merge or cut), never the spacing. `round15-budgets.mjs` checks the rule itself:
    BU-1s (no viewport-based `min-height` in `<main>`) and BU-1b (at most 128 px of blank band between
    the last content of `<main>` and the footer: the section's bottom padding and one block margin).
- A **group** is a visually separate cluster of choices (a card, a bar, a tile grid, a form). The
  shell (concept banner, header, local nav, bottom bar) counts as **one** group; **new:** the alert
  strip, when it shows, is a group of its own.
- **Small print** is (a) a run of text computed below 14 px (`type-caption`, 12 px) and (b) **new:** a
  run of non-link text at 14 px in the secondary colour (`text-muted`). Neither counts when it is a
  provenance or Demo tag (`[data-tag]`), inside the alert strip or the concept banner, or the footer's
  one legal paragraph (`[data-legal]`). A **screen** is each successive 844 px (phone) or 900 px
  (desktop) window of the page from the top.
- Heights include the folded phone footer and the bottom-bar spacer, as the audits' did.

#### BU-1 Page length at 390 px (maximum, footer folded)

Each budget is the page's estimate (section 3) plus about 15 %, or the first draft's budget where
that was already tighter; Malay adds 7.5 %. A budget changes only by a spec change, not in a fix log.

| Page | Today (audit, EN) | ≈ after | Max EN | Max MS |
|---|---:|---:|---:|---:|
| Home `/` | 10,422 | 2,900 | **3,300** | 3,550 |
| Airport hub, full (KUL, PEN, BKI) | 9,591 (KUL), 8,159 (PEN) | 2,400 | **2,800** | 3,000 |
| Airport hub, short (KCH, LGK, SZB and the other flights-only airports) | — | 1,600 | **1,800** | 1,950 |
| Airport hub, directory only (for example PKG) | 5,698 | 1,300 | **1,500** | 1,600 |
| `/help` | 11,081 | 2,300 | **2,600** | 2,800 |
| `/guides`, `/corporate` | 9,867 / 9,197 | 2,200 | **2,550** | 2,750 |
| National pickers (`/map`, `/facilities`, `/transport`, `/parking`, `/shop-dine`, `/lounges`, `/transit`) | 5,439 to 6,390 | 1,300 | **1,500** | 1,600 |
| `/flights` (Flights picker) | 6,390 | 1,900 | **2,200** | 2,400 |
| `/airports` | 8,105 | 2,700 | **3,100** | 3,350 |
| Board on load (it grows on request) | 5,602 | 4,400 | **5,000** | 5,400 |
| Flight detail | 6,856 to 9,480 | 3,300 | **3,600** | 3,900 |
| Terminal map | 8,791 | 2,700 | **3,100** | 3,350 |
| Facilities, Transport | 12,712 / 9,616 | 3,000 | **3,500** | 3,750 |
| Parking | 9,732 | 2,400 | **2,800** | 3,000 |
| Shops and food, first view; Lounges | 32,109 / 11,645 | 3,600 | **4,100** | 4,400 |
| Outlet | — | 2,300 | **2,650** | 2,850 |
| Transit, KLIA | 11,921 | 3,800 | **4,400** | 4,700 |
| Transit, BKI and KCH; short transit page (PEN, LGK, SZB) | — | 1,800 / 1,400 | **2,100** | 2,250 |
| Coming-soon section page | 5,310 | 1,400 | **1,600** | 1,750 |
| Meeting someone (new) | — | 2,200 | **2,500** | 2,700 |
| Help topic | — | 1,900 | **2,200** | 2,350 |
| Help contact | — | 1,700 | **2,000** | 2,150 |
| Departing guide | 11,363 | 3,700 | **4,300** | 4,600 |
| Security guide | — | 4,300 | **4,950** | 5,300 |
| Other guides (no estimate yet; S0.1 records each baseline) | 4,438 to 9,867 | — | **4,500** | 4,850 |
| Corporate About | 10,349 | 4,600 | **5,300** | 5,700 |
| Leadership | 12,428 | 3,600 | **4,150** | 4,450 |
| Our airports | 7,874 | 3,800 | **4,350** | 4,700 |
| Business with us | 7,224 | 2,300 | **2,650** | 2,850 |
| Careers | 4,151 | 1,500 | **1,750** | 1,900 |
| Governance | 7,309 | 2,500 | **2,900** | 3,100 |
| Media centre | 12,083 | 2,900 | **3,350** | 3,600 |
| News article | 4,940 | 2,200 | **2,550** | 2,750 |
| Sustainability | 6,397 | 2,400 | **2,750** | 2,950 |
| Notices | 4,538 | 1,600 | **1,850** | 2,000 |
| Search | 2,792 to 4,538 (group) | 1,700 | **1,950** | 2,100 |
| Concierge | 4,127 | 2,000 | **2,300** | 2,450 |
| My journey, Offline | 2,792 to 4,538 (group) | 1,900 / 2,000 | **2,300** | 2,450 |
| About this prototype | 15,041 | 6,500 | **7,000** | 7,500 |
| Assistance and accessibility | 13,002 | 4,200 | **4,850** | 5,200 |
| Accessibility statement (new) | — | 3,600 | **4,150** | 4,450 |
| Privacy | 9,272 | 4,000 | **4,600** | 4,950 |
| Terms | 4,615 | 4,300 | **4,500** | 4,850 |
| Credits (groups closed) | 34,573 | 2,300 | **2,500** | 2,700 |
| Design system | 56,886 | — | exempt (internal, `noindex`) | exempt |
| Phone footer, folded | 1,818 | 650 | **700** | 760 |

At 1440: the home is at most **3,300 px**, every hub at most **2,600 px**, the footer at most
**680 px**, and **no page shows more on desktop than on the phone**: a list closed on the phone is
closed on desktop, and no page is more than 10 % taller at 1440 than at 390 (**Lead amendment L-5
(2026-12-14):** the terminal map is exempt from this ratio, BU-1r; the round-12 rule, the drawing is the
page, full width, at least 72vh, `map.spec.ts:85`, wins) (today corporate About is
10,945 px on desktop against 10,349 on the phone, because the desktop opens every list).

#### BU-2 First-screen choices (maximum)

| Page type | Today 390 / 1440 | Max 390 | Max 1440 |
|---|---|---:|---:|
| Home | 21 / 28 | **20** | **24** |
| Airport hub | 13 / 34 | **19** | **23** |
| National picker, coming-soon page, directory-only hub | 10 / 20 | **15** | **18** |
| Index hubs (Help, Travel guides, Company overview) | 11 to 12 / 22 to 27 | **21** | **25** |
| Section page whose answer is a list (board, directory, map; **Lead amendment L-3 (2026-12-14):** and Facilities, whose answer is a list of kinds) | 14 to 24 / 28 to 41 | **24** | **34** |
| Other section pages, flight detail, outlet, meeting | 10 to 16 / 24 to 29 | **18** | **24** |
| Documents, utility pages, `/airports` | 8 to 17 / 17 to 35 | **15** | **18** |

The home and hub counts stay near today's on purpose: up to 9 of them are the one equal grid that
names every section (owner point 2). What must fall is the number of **groups**:

- **BU-2a** At most **4 groups** on any first screen (the shell is one; the alert strip, when shown,
  is another). Today the home has 6 on the phone and 5 on desktop.
- **BU-2b** At most **one search field** on any first screen besides the header's Search control
  (today the home shows two different searches).

#### BU-3 Taps and clicks (maximum)

Counted as in audit 1: opening a menu, sheet or panel is a tap; an in-page reveal ("Show all 214", a
letter link into the hidden group, a closed `<details>`) is a tap; no step may need a sideways swipe
or more than one screen of scrolling. **One exception, on desktop only:** reaching the footer costs no
tap (one End key or scroll gesture; the footer is the directory, Apple's pattern), so a footer link is
one click from any desktop page. Phones never rely on the footer: every footer link is also in the
phone Menu (2.6), except Search, which is the bar's Search › "Open the search page".

| From | To | Phone, nothing chosen | Phone, airport chosen | Desktop, nothing chosen | Desktop, airport chosen |
|---|---|---:|---:|---:|---:|
| Home | Any section of any airport | **3** (airport button › chooser airport › hub tile); **2** for the 7 sections in the home grid (tile › picker airport); **1** for a section offered at one airport only | **4** (airport button › Change airport › airport › tile) | **3** (At the airport › airport › tile); **2** for the 7 sections in the home grid (tile › picker airport) | **3** (At the airport › airport › tile) |
| Home | A section of the chosen airport | — | **1** (grid tile; 2 for Transit: airport button › tile) | — | **1** (grid tile; 2 for Transit: At the airport › Transit) |
| Home | Any hub, help topic, travel guide | **3** | **3** | **3** | **3** |
| Home | Any page in the sitemap | **4** | **4** | **3** | **3** |
| Any page | Any section of the chosen airport | — | **2** (Sections, or the airport button off airport pages, › item) | — | **2** |
| Any page | Help centre, Travel notices, Contact | **3** | **3** | **2** | **2** |

#### BU-4 Navigation sizes (maximum)

| Surface | Budget |
|---|---|
| Global header, desktop | **4** menus + **3** tools (airport button, Search, My journey) + logo |
| Global header, phone | logo + airport button (**2** controls) |
| Bottom bar, phone | **5** items (unchanged) |
| Airport local nav | **3** items desktop (name, Sections, Flights pill), **2** phone (name, Sections) |
| Corporate local nav | **2** items (Malaysia Airports, Sections), on every corporate page including the overview |
| Menu panel | at most **3** columns; at most **9** items per column (a column title is not an item) |
| Phone Menu, level 1 | at most **10** controls (9 in 2.6); one screen at **390 × 844 and 390 × 664** (Safari with its toolbars showing) at 100 % text in both languages |
| Phone Menu, level 2 | one screen at 390 × 844 and 390 × 664 at 100 % text in both languages: one 52 px header row and at most **12** single-column rows of 48 px |
| Sections panel | Overview + every offered section + Meeting someone (where it exists) + Change airport; at most **12** choices (KLIA: 11) |
| Desktop nav without the Menu button | from **60 rem** (960 px) in English and **70 rem** (1,120 px) in Malay |

#### BU-5 Chrome (maximum)

Figures are for the default `MA_DEMO_ALERT=home`; with `on`, or with a real critical alert, add the
44 px strip to every first-screen figure.

| | Phone, home and notices | Phone, other pages | Phone, airport and corporate pages | Desktop, home and notices | Desktop, other pages | Desktop, airport and corporate pages |
|---|---:|---:|---:|---:|---:|---:|
| Chrome on the first screen | **191 px** (alert 44 + banner 32 + header 56 + bar 59); today 205 | **147 px** (32 + 56 + 59) | **195 px** (147 + local nav 48); today 261 | **136 px** (44 + 32 + 60); today 145 | **92 px** (32 + 60) | **144 px** (92 + local nav 52); today 247 |
| Sticky chrome once scrolled down | **115 px** (header + bar) | **115 px** | **107 px** (local nav + bar) | **60 px** | **60 px** | **52 px** |

#### BU-6 Small print and repetition

- **BU-6a** At most **one run of 12 px small print per screen**, and at most **2 runs of 14 px
  secondary-colour non-link text per screen** besides tags (counting rules above), on every page except
  the design system (today the desktop home's first screen alone has 22 runs of 12 px text). The
  footer's one `[data-legal]` paragraph is exempt.
- **BU-6b** Tags: at most **one** provenance or Demo tag per card or row; at most **3** tags on any
  first screen.
  **Lead amendment L-10 (2026-12-14):** accepted as built: Transport's provenance tags sit inside each
  open row (the summary keeps the empty tag slot); a help topic's Related line and exit row are one
  "where next" block; the four counting corrections I4 made to `round15-budgets.mjs` stand (the
  current language, links to the page itself, `sr-only` variants, the sticky chrome read once the page's
  scripts run).
- **BU-6c** **Zero** legend blocks ("How to read this guidance", "How sure we are", "What the sources
  tell us") outside About this prototype; **zero** per-card "N sources" toggles; **at most one**
  "Sources and dates" disclosure per page.
- **BU-6d** At most **3** visible links to About this prototype per page (concept banner, footer, and
  a board's Demo label where there is one). Deep links inside closed disclosures do not count.
- **BU-6e** Within `<main>` on any first screen, **no two controls link the same path** (a fragment
  does not make a path distinct). Links in persistent navigation (alert strip, concept banner, header,
  local nav, bottom bar) are not compared with links in `<main>`: a hub's Flights tile and the bar's
  Flights (or the desktop Flights pill) may share a path, and count once as a choice. **No two
  first-screen controls open the same panel** (on airport pages the header's Change opens the chooser
  and Sections opens the Sections panel).
- **BU-6f** A notice appears **at most once** per page (the notices page's demonstration panel is the
  round-14 exception: the strip's "Details" points at it).
- **BU-6g** The 5-row departures preview appears **at most once** per page, and only on the home and
  airport hubs.
- **BU-6h** "Not published" (and its Malay) appears only in a row that also says who to ask or where to
  look, and at most **3** times per page (today: Facilities 33, Penang map 40).
- **BU-6i** At most **6 visible h2 blocks** on a section page (the Sources and dates disclosure does
  not count); anything more sits inside the page's closed disclosures (today Transport has 9 headed
  blocks and Transit 8).

#### BU-7 Media

- **BU-7a** At most **one** video on any page, and only on the home hero at 48 rem and wider (D-3).
  So at most one Pause control per page (today 8 pages have one).
- **BU-7b** At most **one** photograph on any first screen; **no** photo band on section pages.
  **Lead amendment L-4 (2026-12-14):** Leadership is exempt; its 4:5 portraits are the page's content
  (3.26, C1 decision 6), and it keeps the 4:5 grid.

#### BU-8 Type

Round 14's limit stays: at most **8** type sizes per page (`scripts/qa/type-sizes.mjs`); hubs and
pickers should use at most **6**.

---
## 2. Site tree and navigation system

### 2.1 The shell on every page (NV-1)

```
Desktop 1440, home and notices pages (the demonstration strip shows there by default, D-1)
+----------------------------------------------------------------------------------------------+
| (!) Example only: a critical disruption would be announced here.  [Demo]  Details >           |  44  scrolls away
| Concept prototype, not an official Malaysia Airports website >                            BM |  32  scrolls away
| [MALAYSIA AIRPORTS]  Flights  At the airport  Travel guides  Help   (o Choose airport v)  Q [] |  60  sticky (not on airport or corporate pages, 2.4)
+----------------------------------------------------------------------------------------------+
Other pages: the same without the strip (unless a real critical alert is in effect, or MA_DEMO_ALERT=on).
Airport pages: the airport button reads "Change" (2.3).

Phone 390, home
+--------------------------------------+
|(!) Critical alerts show here.[Demo] >|  44  one line (the demonstration's short text)
| Concept prototype, not official >  BM|  32
| [MALAYSIA AIRPORTS] (o Choose airport)|  56  sticky (not on airport or corporate pages)
|                                      |
| Home  Flights  (Search)  Journey Menu|  59  fixed, unchanged
+--------------------------------------+
The strip row reads "Critical alerts show here." [Demo] "Details ›"; it shows on the home and notices
pages only by default.
```

| Part | 390 | 1440 | Rule |
|---|---|---|---|
| Alert strip | 44 px, one line for the demonstration | 44 px | Round 14 (spec 3) unchanged for real alerts: a real critical alert shows on every page in every setting and is never shortened. The demonstration shows on the home and notices pages by default (`MA_DEMO_ALERT=home`, D-1; `on` = every page, as in round 14). Below 48 rem it uses its short text, "Critical alerts show here." / "Amaran kritikal di sini.", and the severity word "Alert" is not shown for the demonstration (HO-6). |
| Concept banner | 32 px: "Concept prototype, not official ›" + BM | 32 px: full text + BM / EN | Text and link unchanged (round-14 must-keep). Assistance, Corporate site and Display settings leave this row (they live in the Help menu, the phone Menu and the footer). |
| Header | 56 px: logo, airport button | 60 px (was 68): logo, 4 menu buttons, airport button, Search, My journey | The concierge icon goes (it is the first row of Search and an item of Help). On pages under `/[airport]` the airport button is a quiet "Change" (2.3). |
| Bottom bar | 59 px: Home, Flights, Search, Journey, Menu | none | Unchanged; Flights follows the chosen airport, else `/flights`. |
| Footer | ≤ 700 px folded | ≤ 680 px | The directory (2.7). |

Below 60 rem (English) or 70 rem (Malay), desktop shows logo, airport button, Search, My journey and a
"Menu" button that opens the phone Menu sheet (2.6). The breakpoints are language-specific
(`:lang(ms)`) as today and must be re-measured at the 125 % site text setting; if the bar overflows
there, the breakpoint becomes a container query on the header (LG-T2).

First-screen choices from the shell (counted once per path): **9 on the phone home** (Details,
banner, BM, logo, airport button, bar Flights, Search, Journey, Menu; the bar's Home is the logo's
path), **8 on other phone pages** (no strip); **11 on the desktop home** (Details, banner, BM, logo,
4 menus, airport button, Search, My journey), **10 on other desktop pages**. Today 8 and 17 to 18.

### 2.2 The four global menus (NV-2)

**Behaviour.**

- Each top item is a `<button aria-expanded aria-controls>` (disclosure navigation; never
  `role="menu"`). The panel is a `<nav aria-label="{menu name}">` placed right after the header in
  the DOM, so Tab runs from the button into the panel.
- It opens on click, Enter or Space; with a mouse also after a 150 ms hover (never on touch). It stays
  open while the pointer is over the button or panel, with a 300 ms grace on leaving. Escape, a click
  outside, or Tab past the last item closes it and returns focus to its button. Moving between the 4
  buttons while one is open swaps panels without a close-open flash.
- The panel is full width under the header and **overlays** the page (dimmed backdrop); nothing on
  the page moves (CLS-T2).
- Columns: the first in `type-display-sm` (24 px, Apple's large column), the rest `type-body-sm`
  (14 px) rows of at least 32 px (44 px on touch). At most 3 columns and 9 items per column.
- **Every item is a plain `<a href>`** in the server HTML, including Display settings (a link to
  `/accessibility#settings` that opens the display panel in place when JavaScript runs).
- **Network rule (items never disappear).** With no airport chosen, section items link to the
  national pickers (2.3); a section offered at exactly one airport links straight to that airport's
  section (Shops and food → `/kul/shop-dine` today; computed, so it reverts by itself when a second
  airport gains the section). With an airport chosen, after hydration the client swaps each item the
  airport offers to that airport, in place and at the same size (today's static-shell rule; CLS-T1);
  an item it does not offer keeps its network link. The panels never change shape from airport to
  airport. A column title changes to "At {airport}" only when every item in the column is offered
  there.
- **No cross-references.** Each destination is listed in its one home menu only (P1). Transit lives
  in At the airport; delays live in Help.
- Motion: fade and 8 px drop, 240 ms in, 160 ms out, CSS only; instant under either reduced-motion
  setting (RM-T1).

Sections are listed in the one display order (2.5): Flights · Terminal map, Facilities, Shops and
food, Lounges, Transit · Transport, Parking.

**Flights** (Penerbangan)

| Flights (large) | Flight boards |
|---|---|
| Find a flight *(`/flights`, the Flights picker: the flight field, then every board)* | KLIA |
| Meeting someone | Penang |
| My journey | Kota Kinabalu |
| | Kuching |
| | Langkawi |
| | Subang |

"Meeting someone" names its airports: with none chosen, or with an airport that has no meeting page,
the row reads "Meeting someone at: KLIA · Penang · Kota Kinabalu" (three links, each to
`/[a]/meeting`); with KLIA, Penang or Kota Kinabalu chosen it is one link, "Meeting someone at KLIA".
The chosen airport's board row is marked "Your airport". The other 15 boards are one tap away on Find
a flight, which lists all 21.

**At the airport** (Di lapangan terbang)

| Choose an airport (large) | In the terminal | Getting here |
|---|---|---|
| KLIA | Terminal map | Transport |
| Penang | Facilities | Parking |
| Kota Kinabalu | Shops and food | |
| Kuching | Lounges | |
| Langkawi | Transit | |
| Subang | | |
| All 39 airports › | | |

With an airport chosen, column 1 starts with "KLIA · Overview ›" marked "Your airport", then the other
main airports (choosing one navigates, 2.3). "Where I parked" is not listed here: it lives on each
Parking page and on My journey.

**Travel guides** (Panduan perjalanan; renamed from "Plan your journey", D-5)

| Before you fly (large) | Borders and arriving | Extra needs |
|---|---|---|
| First time flying | Immigration and customs | Families |
| Departing | Arriving | Reduced mobility |
| Check-in and bag drop | | Hidden disabilities |
| Security | | Older travellers |
| Packing and bags | | All travel guides › |

**Help** (Bantuan)

| Help (large) | Help topics | More from Malaysia Airports |
|---|---|---|
| Help centre | Flights and disruption | Company overview |
| Travel notices | Delayed or damaged bags | About |
| Contact Malaysia Airports | Lost property | Leadership |
| Assistance and accessibility | Terminals and finding your way | Our airports |
| Ask the concierge | Parking and transport | Business with us |
| Display settings | Feedback and complaints | Sustainability |
| | Scam alerts | Careers |
| | | Media centre |
| | | Governance |

Every guide, every help topic and every corporate page is named, and each has one home menu.
Corporate is not a global menu (D-6): it is Help's third column, a phone Menu row and a full footer
column. About this prototype is not in this column (it is not "from Malaysia Airports"); it is in the
concept banner, the phone Menu's "About this site" and the footer's "About this site".

### 2.3 Airport button, chooser, national pickers and airport context (NV-3)

**Airport button.**

| State | Label | Opens |
|---|---|---|
| None chosen | "Choose airport" / "Pilih lapangan terbang" (gold edge, as today) | The chooser |
| Chosen, on a page outside `/[airport]` | "KLIA" (and "· T1" when a terminal is set) | The airport's **Sections sheet** (the same component as the local nav's, LN-2), which ends with "Change airport" |
| On any page under `/[airport]` | "Change" / "Tukar", quiet (no gold edge, no airport name) | The chooser. The local nav already names the airport and carries Sections, so the airport is not named three times at the top and no two controls open the Sections sheet (BU-6e) |

Accessible names: "Choose an airport" / "KLIA: sections and change airport" / "Change airport".

**Chooser** (dialog on desktop, sheet on phones):

| Block | Contents |
|---|---|
| Title | "Choose an airport" (on non-airport pages: "Go to an airport") |
| Search | "Airport, city or code" |
| Main airports | 6 rows: **KLIA · Terminals 1 and 2** (one choice, D-9), Penang, Kota Kinabalu, Kuching, Langkawi, Subang |
| Other airports | Domestic airports as rows; "Show 17 STOLports" closed |
| Footer | "All 39 airports ›" (`/airports`) |

**One behaviour (D-7).** Choosing an airport anywhere sets the context and navigates: from a section
page to the same section at the new airport if it offers it, otherwise to the new airport's hub; from
a national picker to that section at the new airport (as today); from anywhere else to the hub.
`sameSectionPath` is rewritten to this rule in S0.2 (today it returns `null` off airport pages and
sends a section the new airport lacks to its coming-soon page). KLIA is chosen with terminal **All**;
the terminal is set on the pages where it matters (board, map, directory), as `?t=T1|T2` and the
stored preference do today, and the local nav shows "T1" when one is set. The Sections panel has no
terminal switch (navigation, not a filter).

**National pickers.** `/flights`, `/map`, `/facilities`, `/transport`, `/parking`, `/shop-dine` and
`/lounges` keep their URLs and become one-screen pages that answer "which airport?" (3.12); `/transit`
is new, so Transit has a picker of its own (`SECTION_HUBS.transit` becomes `/transit`). Menu items,
home tiles and footer links go there when no airport is chosen. A picker whose section is offered at
only one airport (`/shop-dine` today) is skipped by navigation (the link goes straight to the
airport's section), is left out of the sitemap and is `noindex`, all computed, and its URL keeps
answering for direct and legacy traffic. There is no client-only "filtered chooser" (judges' J1).

**Airport context.** Remembered on the device as today; visiting an airport page does not change it.
It changes, after hydration and at the same size: the menus' section links (and a column title only
when the whole column is offered), the home grid's links, the home departures preview, the bottom
bar's Flights, the footer's airport links, and the airport button's label. The server HTML always
carries the network links (static-shell rule, `docs/engineering/next16-notes.md`).

### 2.4 Local navs and the Sections panel (LN-1, LN-2)

```
Desktop 1440, airport page (sticky once the global header scrolls away)
+----------------------------------------------------------------------------------------------+
| KLIA  T1                                                           Sections v   ( Flights )  |  52
+----------------------------------------------------------------------------------------------+
Phone 390
+--------------------------------------+
| KLIA  T1                  Sections v |  48
+--------------------------------------+
```

- **LN-1 Items.** The name links to the hub (underlined on hover and focus, so it reads as a link);
  the terminal follows it as plain text when one is set. There is no code chip ("KUL" lives in About
  {airport}). **Sections** / **Bahagian** opens the panel; the label is the owner's own word ("at a
  glance of all the sections"). On desktop, the **Flights** pill leads to the airport's board (filled
  when the board is the current page); phones have Flights in the bottom bar, so the pill is hidden
  there.
- **LN-1a Where.** Every page under `/[airport]`: hub, every section, flight detail, outlet, meeting,
  coming-soon pages. It replaces `src/components/airport/airport-bar.tsx` and `section-nav.tsx`. The
  corporate local nav (3.24) follows the same rules.
- **LN-1b Sticky (D-8).** On airport and corporate pages the global header (and the strips above it)
  scroll away; the local nav sticks at the top. Scrolling up by at least 48 px brings the global
  header back, sliding in above the local nav (transform only, no layout shift); scrolling down hides
  it again. This uses `ScrollChrome`'s `data-scroll-chrome` states (`top`, `hidden`, `revealed`),
  which S0.3 implements in `src/components/shell/scroll-chrome.tsx`. On all other pages the global
  header stays sticky as today. Phones: the same, with the bottom bar fixed. No other bar on a page is
  sticky except the directory's A–Z bar: "On this page" chip rows scroll with the page.
- **LN-1c Anchors.** `scroll-padding-top` equals the sticky stack on each page type (52 or 48 px on
  airport and corporate pages; 60 or 56 px elsewhere; plus the A–Z bar on the directory), set per
  `data-page-type` in `globals.css` (S0.3), and `scroll-padding-bottom` equals the bottom bar on
  phones, so `#between-the-terminals`, `#labels`, `#gaps-kul`, letter groups and focused rows land
  fully clear of sticky bars (WCAG 2.4.11; AX-T6).
- **LN-1d Pangkor-type airports** (no offered section) show the name only: no Sections button.
- **LN-1e Index pages keep Sections.** On the airport hub and the company overview the Sections button
  stays: it is still useful once the grid has scrolled away. One rule for both local navs.
- **Lead amendment L-8 (2026-12-14):** the local nav's Sections control has a server-rendered fallback
  that works without JavaScript (a link to the hub's section grid, `#hub-everything`, in a `<noscript>`
  in place of the button, which `@media (scripting: none)` hides); with JavaScript the button behaves
  as above (polish2-round10:42).

**LN-2 Sections panel.** It overlays under the local nav with the page dimmed; nothing moves.

```
Phone (KLIA)                                Desktop: the same content as a full-width flyout,
+--------------------------------------+    the 8 icons in one row, "Meeting someone at KLIA"
| KLIA                      Sections ^ |    and "Change airport" at the right
+--------------------------------------+
| KLIA · Overview >                    |
| +----------+----------+----------+   |
| | Flights  | Terminal | Facili-  |   |
| |          | map      | ties     |   |
| | Shops and| Lounges  | Transit  |   |
| | food     |          |          |   |
| | Transport| Parking  |          |   |
| +----------+----------+----------+   |
| Meeting someone at KLIA >            |
| Change airport >                     |
+--------------------------------------+
```

- Content: "{Airport} · Overview ›", then the airport's list from the site tree, `airportNav(airport)`:
  its offered sections in display order as a 3-column grid of equal tiles (icon and name), then
  "Meeting someone at {airport} ›" where that page exists; then "Change airport ›". **The hub's grid
  and Meeting row are drawn from the same `airportNav(airport)`**, so the panel and the hub's first
  screen name exactly the same destinations (LN-T2, PG-T2).
- No terminal switch (2.3), no Travel notices tile (notices live in the hub's status line when one is
  in effect, in Help and in the alert strip), no "Not at X yet" line (the hub names missing sections
  once, 2.5).
- The current page's tile is marked (`aria-current="page"`, 2 px ink underline, round-14 style).
- Focus moves to the panel's first link on open; Escape closes and returns focus to Sections; on
  phones it is a modal sheet (focus trapped, page `inert`); on desktop no trap.
- Today's phone panel has 13 choices; the new KLIA panel has 11 (Overview, 8 sections, Meeting
  someone, Change airport; BU-4).

### 2.5 "Show only what exists", one display order (LN-3)

A new predicate, `offeredSections(airport)` in `src/components/shell/sections.ts` (stream S0), decides
what an airport offers inside its own surfaces (hub grid, Sections panel) and what the sitemap lists.
Route availability (`sectionsForContent`, `airportSections`) does **not** change, so every URL and
every legacy redirect in `src/lib/seo/legacy-redirects.ts` keeps working.

| Section | Offered when the airport has… |
|---|---|
| Flights | a demo board (`hasDemoRoutes`) |
| Terminal map | a published map |
| Facilities | at least one facility record |
| Transport | at least one transport option with a fare or a time |
| Parking | at least one car park |
| Shops and food | at least one outlet |
| Lounges | at least one lounge or rest facility |
| Transit | **a transfer fact about this airport**: an inter-terminal option, or a `guidesNotes` note with topic `transit` or `immigration` that is not a suggestion. This is exactly what the transit page renders as airport facts today (`src/app/[lang]/[airport]/transit/page.tsx:104`), so the predicate and the page agree. `hasContent` alone no longer counts. |

Result today (verify in S0 and record in the fix log): **KUL 8** (Flights, Terminal map, Facilities,
Shops and food, Lounges, Transit, Transport, Parking; Transit from 3 inter-terminal options, 2 transit
and 2 immigration notes); **PEN 6** (no Shops and food, no Transit: Penang has no transfer fact);
**BKI 6** (no Terminal map, no Shops and food; Transit from 3 immigration notes:
`bki-sabah-immigration-arrival`, `bki-sabah-entry-slip`, `bki-domestic-departure-documents`); **KCH 2**
(Flights, Transit; Transit from `kch-domestic-departure-documents`); LGK, SZB and the other 15 board
airports 1 (Flights); 18 airports 0. The hub grid is built from this list, so the round-14 Kota
Kinabalu "Explore" bug (tiles missing) cannot recur. D-17 records the alternative (count only
`transit` notes and inter-terminal options, so that only KUL offers Transit).

**Missing sections are named once.** On the hub only, as one plain-text line with no links to empty
pages: "Not in this prototype yet: shops and food, transit. What we have so far ›", the one link going
to About this prototype `#gaps-{code}` (or `#gaps` where the airport has no entry). Menus, the Sections
panel and the pickers do not repeat it (pickers say one plain sentence, 3.12).

**Not-offered pages leave the sitemap.** A section page the airport does not offer (a coming-soon page,
or the short transit pages of PEN, LGK and SZB) keeps answering for direct and legacy traffic, is
`noindex, follow` (as coming-soon pages already are, `src/components/coming-soon/coming-soon-page.tsx`)
and is not linked from navigation. `sitemapPaths()` lists an airport's sections from
`offeredSections`, so `/pen/transit`, `/lgk/transit` and `/szb/transit` leave the sitemap.

**One display order (P11).** `SECTION_DISPLAY_ORDER` in `src/lib/nav/site-tree.ts`: Flights · Terminal
map, Facilities, Shops and food, Lounges, Transit · Transport, Parking. Every surface that lists
sections uses it: the home grid (which leaves out Transit, D-12), the hub grid, the Sections panel,
the menus, the phone Menu, the footer and the pickers (NV-T10). `AIRPORT_SECTION_IDS` keeps its route
and registry order.

### 2.6 Phone: header, bottom bar and Menu sheet (NV-4)

**Level 1** (one screen at 390 × 664 and 390 × 844, 9 controls):

```
+--------------------------------------+
| [MALAYSIA AIRPORTS]              (x) |
| ( o Choose airport               v ) |   or "KLIA · Sections"
| Flights                            > |   28 px titles (type-display-md)
| Find a flight, boards, meeting       |   14 px preview line, secondary
| At the airport                     > |
| Maps, facilities, shops, lounges,    |
| transport, parking                   |
| Travel guides                      > |
| Departing, security, arriving, more  |
| Help                               > |
| Notices, contact, assistance, ask    |
| ------------------------------------ |
| More from Malaysia Airports        > |   17 px rows
| About this site                    > |
| Bahasa Malaysia                      |   the language that is not current
+--------------------------------------+
```

Controls: close, airport row, 4 groups, More from Malaysia Airports, About this site, language. Today
the sheet is 1,525 px with 28 controls and names none of Terminal map, Facilities, Lounges, Parking or
Transit. The "Call Malaysia Airports" row leaves the Menu: the site tells passengers to contact their
airline first, and the contact page's first row is the group line, one tap further.

**Level 2.** A group slides in (240 ms, x only; instant under reduced motion) and focus moves to its
heading. It replaces the sheet's top bar with **one 52 px header row**: "‹ Menu", the group title (a
link where the group has an index page), and close. Rows are **single-column, 48 px, 17 px type**
(C's single column, not A's two columns, so they still read at larger text; 48 px keeps the touch
target above 44 px and lets the longest group fit at 390 × 664: 52 + 12 × 48 = 628 px). Contents are
the menu's columns stacked, in display order, without column subheadings and without cross-references:

| Level 2 | Rows |
|---|---|
| Flights | Find a flight, Meeting someone (one row; with none chosen it names KLIA · Penang · Kota Kinabalu and is 2 rows tall), My journey, the 6 boards: KLIA, Penang, Kota Kinabalu, Kuching, Langkawi, Subang (10 row heights) |
| At the airport | Chosen: "KLIA · Overview", the 7 sections in display order (offered ones into KLIA, the rest to their network links), All 39 airports (9). None chosen: the 7 sections (to the pickers, or straight to the one airport), All 39 airports (8). The airport row of level 1 opens the chooser or the Sections sheet |
| Travel guides | Title links to `/guides`; the 11 guides (11) |
| Help | Title links to `/help`; Travel notices, Contact Malaysia Airports, Assistance and accessibility, Ask the concierge, Display settings (a link to `/accessibility#settings` that opens the panel in place), the 7 topics (12) |
| More from Malaysia Airports | Company overview, its 8 pages, "Malaysia Airports website ↗" (the official site; 10) |
| About this site | About this prototype, Privacy, Terms, Accessibility statement, Photo and video credits, Offline access (6) |

"At the airport" lists 7 sections: Terminal map, Facilities, Shops and food, Lounges, Transit,
Transport, Parking (Flights has its own group).

Modal sheet: focus trapped, page `inert`, Escape and the close button close it, "‹ Menu" returns
focus to the row that opened the level. At 125 % text and above, level 2 may scroll.

### 2.7 Footer: the complete directory (NV-5)

It names **every page type, and the index that lists the rest**: airport hubs through All 39
airports, outlets through Shops and food, news articles through Media centre, flight details through
the boards.

| Flights | At the airport | Travel guides | Help | Malaysia Airports | About this site |
|---|---|---|---|---|---|
| Find a flight | All 39 airports | All travel guides | Help centre | Company overview | About this prototype |
| Meeting someone at: KLIA · Penang · Kota Kinabalu | Terminal map | First time flying | Travel notices | About | Privacy |
| My journey | Facilities | Departing | Contact Malaysia Airports | Leadership | Terms |
| | Shops and food | Check-in and bag drop | Assistance and accessibility | Our airports | Accessibility statement |
| | Lounges | Security | Ask the concierge | Business with us | Photo and video credits |
| | Transit | Packing and bags | Flights and disruption | Sustainability | Offline access *(its first link anywhere)* |
| | Transport | Immigration and customs | Delayed or damaged bags | Careers | |
| | Parking | Arriving | Lost property | Media centre | |
| | | Families | Terminals and finding your way | Governance | |
| | | Reduced mobility | Parking and transport | Malaysia Airports website ↗ | |
| | | Hidden disabilities | Feedback and complaints | | |
| | | Older travellers | Scam alerts | | |
| | | | Display settings | | |
| | | | Search | | |

**Airport links** follow the network rule of the menus (2.2): with none chosen they go to the national
pickers (straight to the airport where only one offers the section; "All 39 airports" to
`/airports`); with an airport chosen, a section it offers points into it and any other keeps its
network link, so no footer link leads to a coming-soon page. "Meeting someone" follows the Flights
menu's rule.

Below the columns: the group contact line ("+60 3 8777 0000 (group line) · info@…", no note), then
English / Bahasa Malaysia and Back to top, all three in `type-body-sm` (14 px) and ink colour; then the
concept line and the trademark credit as **one 12 px paragraph marked `data-legal`** (wording
unchanged), the only small print the footer carries (BU-6a). Above the columns, desktop pages show
the breadcrumb ("Home › KLIA › Transport"), which replaces the breadcrumbs in the content area.

Leaving the footer: the tagline and footer logo, the "What this prototype is" card, the second links to
About this prototype and to `/accessibility`, the 12 px note under the contacts, the separate
"Corporate contact" link (Contact Malaysia Airports is the one contact page, D-16), and the Design
system link (now one link from About this prototype, D-15).

**Markup (no JavaScript, no shift).** Two renderings of the same site-tree data: at 48 rem and wider,
six open columns; below 48 rem, six `<details>` (closed by default) with the same lists. CSS shows one
and `display: none`s the other, so exactly one is in the accessibility tree. Closed `<details>` content
is found by find-in-page. Nothing collapses after hydration. (A single markup with
`::details-content` is allowed instead if it passes NV-T7 in Chromium, WebKit and Firefox.)

Height: ≈ 640 px desktop (6 columns of 14 px rows), ≈ 650 px phone closed.

### 2.8 Search, concierge and display panel (NV-6)

- **Search palette.** Field "Search flights, places and help" (the home field says "Flight number,
  city or airline", so the two never look like the same box). Empty state: 6 quick links, **"Ask the
  concierge" first**, then Find a flight, Terminal map, Transport, Parking, Travel notices. Typing
  shows grouped results; when the text reads as a question, the last result row is "Ask the
  concierge: '…'". Flight results keep one Demo tag on their group, and the footnote "Flights are
  demonstration data" shows **only when flight results are listed** (HO-2). The palette **always ends
  with "Open the search page ›"** (`/search`, carrying the typed text), so the search page has a
  two-tap path on phones.
- **Concierge panel.** 4 suggested questions (today 6), one privacy line ("Nothing you type is
  stored. Privacy ›"), "Open full page" (`/concierge`). Answers about flights and queues keep their
  demonstration banner (HO-2).
- **Display panel.** Unchanged; opened by links to `/accessibility#settings` (Help menu, phone Menu,
  footer) that open it in place when JavaScript runs; its home on a page is `/accessibility`'s
  "Display settings" section.

### 2.9 The site tree: every route, its depth and how it is reached (NV-7)

The tree is one typed module, `src/lib/nav/site-tree.ts` (stream S0). The menus, the phone Menu,
the footer, the Sections panel, the hub grids, the pickers and the completeness test read it; no list
of links is written twice. It holds each destination's one label (EN and MS), its home menu and
column, its footer column, its route builder (network and per airport), its availability rule (from
`offeredSections` and `hasMeetingPage`), and `SECTION_DISPLAY_ORDER`.

Depth = taps from the home page on a phone, **no airport chosen**, by the shortest calm path ("bar" =
bottom bar, "Menu" = phone Menu sheet). Desktop clicks are in brackets where they differ; on desktop a
footer link is one click (BU-3).

| Route (both `/en` and `/ms`) | Page (its label) | After this round | Reached from | Depth |
|---|---|---|---|---:|
| `/` | Home | Rebuilt (3.2) | Logo, bar Home | 0 |
| `/flights` | Flights (picker; "Find a flight" in the Flights menu and footer) | One screen (3.12) | Bar Flights, home Flights tile, Flights menu, footer | 1 |
| `/[a]/flights` (21) | Board ("Flights") | Kept (3.8) | Find a flight, local nav pill, Sections, Flights menu (6 boards), hub grid | 2 |
| `/[a]/flights/[flightId]` | Flight detail | Gains local nav (3.7) | Board rows, home and hub previews, My journey, search | 1 (home preview) to 3 |
| `/[a]/flights/feed`, `/flights/feed` | JSON feeds | Unchanged | Board clients | — |
| `/map`, `/facilities`, `/transport`, `/parking`, `/lounges` | National pickers | One screen each (3.12) | Home tiles, At the airport menu, phone Menu, footer (none chosen) | 1 |
| `/transit` | Transit picker | **New** (3.12) | At the airport menu, phone Menu, footer (none chosen) | 3 [2] |
| `/shop-dine` | Shops and food picker (one airport today) | Skipped by navigation while one airport offers it; out of the sitemap and `noindex` (computed) | Direct and legacy traffic | — |
| `/[a]` (39) | Airport hub | Rebuilt: full, short, directory-only (3.3 to 3.5) | Airport button › chooser, home airport tiles, At the airport menu, `/airports`, local nav name | 2 |
| `/[a]/{map, facilities, transport, parking, shop-dine, lounges, transit}` offered | Sections | Section template (3.6, 3.8) | Picker, hub grid, Sections, menus, footer, search; Shops and food straight from the home tile | 2 (Shops and food 1; Transit 3) |
| `/[a]/{section}` not offered | Coming-soon page or short transit page | One short template (3.9, 3.11); `noindex`, out of the sitemap, not linked by navigation | Direct and legacy traffic | — |
| `/[a]/map/plan/[terminal]` | Plan image route | Unchanged | Map viewer | — |
| `/[a]/shop-dine/[outlet]` (8) | Outlet | Shortened (3.8) | Directory tiles (after "Show all" or a letter), map places, search | 3 |
| `/[a]/meeting` (KUL, PEN, BKI) | Meeting someone | **New** (3.10) | Flights menu, hub Meeting row, Sections, board Arrivals view, Arriving guide, footer | 3 [2] |
| `/[a]/meeting` (any other airport) | Designed 404 | Never linked (3.10) | — | — |
| `/airports` | All 39 airports | Shortened (3.13) | Chooser footer, At the airport menu, home "All 39 airports", footer | 2 |
| `/airports/not-published` | Redirect only | Unchanged (308 to `/airports` or the section page) | — | — |
| `/journey` | My journey | Gains My needs (3.20) | Bar Journey, header icon, Flights menu, footer | 1 |
| `/journey/content/[airport]` | JSON | Unchanged | My journey client | — |
| `/search` | Search | Empty state = quick links (3.21) | Bar Search › "Open the search page", footer | 2 [1] |
| `/search/index.json` | JSON | Updated for redirects and anchors | Search client | — |
| `/concierge` | Ask the concierge | Shortened (3.22) | Help menu, phone Menu Help, footer, Search first row › panel › "Open full page" | 3 [2] |
| `/concierge/knowledge.json` | JSON | Updated for redirects and anchors | Concierge client | — |
| `/offline` | Offline access | Shortened (3.23) | Phone Menu "About this site", footer (its first links) | 3 [1] |
| `/notices` | Travel notices | List first (3.17) | Alert strip Details (home), Help menu, phone Menu Help, hub status line, footer | 1 |
| `/help` | Help centre | 9 topic tiles first (3.14) | Home Help tile, Help menu, phone Menu Help title, footer | 1 |
| `/help/[topic]` (8 kept) | Help topic | Template (3.15) | Help centre tiles, Help menu, phone Menu Help, footer, search | 2 |
| `/help/contact` | Contact Malaysia Airports | Merged (3.16) | Help centre tile, Help menu, footer, every "Contact ›" | 2 |
| `/help/about-this-site`, `/help/privacy`, `/help/accessibility` | — | **308** to `/about-this-prototype`, `/privacy`, `/accessibility` | — | — |
| `/accessibility` | Assistance and accessibility | Short assistance hub (3.27) | Help centre tile, Help menu, footer | 2 |
| `/accessibility/statement` | Accessibility statement | **New route** (3.28) | Phone Menu "About this site", footer, `/accessibility`, About this prototype | 3 [1] |
| `/guides` | Travel guides | 12 tiles (3.18) | Home tile, Travel guides menu, phone Menu title, footer | 1 |
| `/guides/[topic]` (11) | Guide | Template (3.19) | Guides tiles, Travel guides menu, phone Menu, footer, flight detail step 1 (Departing) | 2 |
| `/corporate` | Company overview | Sections first (3.25) | Help menu column 3, phone Menu "More from Malaysia Airports", footer, corporate local nav name | 3 [2] |
| `/corporate/{about, leadership, network, business, sustainability, careers, news, governance}` | Corporate pages | Template (3.26) | Help menu column 3, phone Menu, footer, overview tiles, corporate Sections | 3 [2] |
| `/corporate/contact` | — | **308** to `/help/contact#corporate-office` | — | — |
| `/corporate/news/[slug]` (14) | News article | Shortened (3.26) | Media centre rows, overview "Latest news", search | 4 [3] |
| `/about-this-prototype` | About this prototype | The one provenance page (3.29) | Concept banner, phone Menu "About this site", footer, every Sources disclosure | 1 |
| `/privacy`, `/terms`, `/credits` | Privacy, Terms, Photo and video credits | 3.30 to 3.32 | Phone Menu "About this site", footer; privacy also from the concierge panel; credits from end-of-page credit lines | 3 [1] |
| `/design-system` | Design system | Unchanged, `noindex` (3.33) | One link on About this prototype | 2 |
| `/[...rest]`, `not-found`, `src/app/global-not-found.tsx` | Designed 404 | Gains the Explore grid as its body (3.34) | Unknown URLs | — |
| `/api/*` | APIs | Unchanged | — | — |

### 2.10 URL changes, redirects and anchors (NV-8)

| Change | Detail |
|---|---|
| New route files | `src/app/[lang]/accessibility/statement/page.tsx`; `src/app/[lang]/transit/page.tsx` (the Transit picker); `src/app/[lang]/[airport]/meeting/page.tsx` (generated for the airports where `hasMeetingPage` is true, KUL, PEN and BKI today; any other airport renders the designed 404 through a guard in the page, as the outlet page does with `MissingPage` (`src/app/[lang]/[airport]/shop-dine/[outlet]/page.tsx:86`), so `ensureStatic` is kept) |
| New 308 redirects (both locales) | `/help/about-this-site` → `/about-this-prototype`; `/help/privacy` → `/privacy`; `/help/accessibility` → `/accessibility`; `/corporate/contact` → `/help/contact#corporate-office` |
| Where | `next.config.ts` `redirects()` via `src/lib/seo/shortcut-redirects.ts` (or a new `round15-redirects.ts` beside it). Redirects to a fragment are already shipped and tested in `legacy-redirects.ts` (`#kul-t1-fast-track`), so the fragment form is a known-good pattern here; CM-T4 and CM-T7 still test it |
| No chains | Any legacy or shortcut redirect whose destination is one of the four sources is re-pointed at the final destination (CM-T3 fails on a chain) |
| Registries | The three help topics leave `HELP_TOPICS` / `HELP_TOPIC_ORDER` (their questions move to the pages they redirect to, section 4); `/corporate/contact` leaves the corporate section list; `src/lib/seo/site-routes.ts` gains an explicit exclusion list of the four redirect sources (S0, so the sitemap is right before C deletes `corporate/contact/page.tsx`), lists airport sections from `offeredSections`, leaves out pickers offered at one airport, and adds `/accessibility/statement`, `/transit` and the meeting pages; the search index and the concierge knowledge stop citing the old URLs |
| Renamed labels, same URLs | "Plan your journey" → "Travel guides" / "Panduan perjalanan" (`/guides`); help topic "Baggage" → "Delayed or damaged bags" / "Bagasi lewat atau rosak" (`/help/baggage`); guide "Baggage" → "Packing and bags" / "Mengemas dan bagasi" (`/guides/baggage`); `/corporate` → "Company overview" / "Gambaran syarikat"; the accessibility page's settings section → "Display settings" (D-18) |
| Unchanged | Every airport, section, coming-soon, outlet, flight, national, corporate and news URL; `/airports/not-published`; `/design-system` |

**Anchors that must survive.** Redirects, the search index, the concierge and other streams' code link
to these ids; restructuring a page must keep them (CM-T7):

| Anchor | Linked from | Rule |
|---|---|---|
| `kul-t1-fast-track`, `kul-t2-fast-track` on `/kul/facilities` | Legacy 308s (`legacy-redirects.ts`, `?t=T1#kul-t1-fast-track`) | The Fast Track row of the one list of kinds keeps one id per terminal, and the row opens when it is the `:target` (or the hash matches after hydration) |
| `transport-pen-car-rental` on `/pen/transport` | Legacy 308 | Penang's car-rental option keeps its row and id. AP-TR6's "car rental → gaps" applies only where an airport has no car-rental option (KLIA), never as a template rule |
| `statement` on `/accessibility` | `about-this-prototype/page.tsx:245` and older links | Kept as the id of the "Accessibility statement ›" row |
| `contacts` on `/help` | `accessibility/page.tsx:350`, `help/[topic]/page.tsx:171`, `contact-list.tsx:93` | Kept as the id of the help centre's one contact row |
| `settings` on `/accessibility` | `guides.ts:1166`, `guides.ts:1258`, every Display settings link | Kept as the id of the "Display settings" section |
| `not-published` on `/accessibility` | `src/lib/search/documents.ts:82`, `src/lib/concierge/engine.ts:902` and `:1716` | The block goes (3.27): stream A re-points these three links to `/about-this-prototype#gaps-kul` (A5) |
| Every FAQ id of the 3 redirected help topics | Search index, concierge knowledge, help search, journey and transport hand-offs | Each question keeps its id on its new page (`/about-this-prototype`, `/privacy`, `/accessibility`). One helper, `faqHref(faq)` in `src/lib/nav/faq-href.ts` (S0), is the only way FAQ links are built and returns the final URL with no 308 hop; it replaces the `/help/${faq.topic}#${faq.id}` template in `src/lib/search/documents.ts:413` and `src/lib/concierge/knowledge.server.ts:63` (A), `src/components/flights/journey-content.ts:80` and `src/components/transport/transport-data.server.ts:29` (B), and `src/components/help/who-handles.tsx:48`, `help-search.tsx:79` and `src/app/[lang]/help/page.tsx:74` (C) |
| `between-the-terminals`, `labels`, `gaps`, `gaps-{code}`, `notices-{code}`, `demo-critical-alert`, `corporate-office`, `meeting-point` | This spec | New or kept; LN-T4 and CM-T7 check them |

No URL that answers today answers 404 after this round (CM-T3).

---
## 3. Page specs

How to read this section:

- **Blocks** are listed in DOM order. "390" and "1440" say how the block behaves at each width.
  "Closed" means a native `<details>` (or `hidden="until-found"`) whose content stays in the server
  HTML, is announced as collapsed and is found by find-in-page.
- **First screen** counts use the rules of 1.2 (once per path; persistent navigation not compared with
  `<main>`): shell 9 on the phone home and 8 elsewhere, 11 on the desktop home and 10 elsewhere, plus
  the local nav on airport and corporate pages (2 phone, 3 desktop on airport pages). The budget it
  must meet is named (BU-2).
- Heights marked "≈" are estimates from the audits' block sizes; the budgets in BU-1 are binding.
- **Tiles** are round-14 equal boxes: icon (20 px, `aria-hidden`) and a name in a two-line reserved
  slot (`type-body-sm` 14 px, weight 500 on phones; `type-title-sm` 17 px on desktop), no second line,
  the whole tile one link, at least 44 px tall. At 390 px and below a tile is 88 px tall (16 px top and
  bottom padding, 20 px icon, two 18 px label lines) with 8 px side padding, in a grid with 8 px gaps;
  the Malay dictionary carries soft hyphens (U+00AD) in the long tile words (after "Peng" in
  Pengangkutan, "Pener" in Penerbangan, "Kemu" in Kemudahan), which Chromium and WebKit honour in any
  language (LG-T3 checks 320 px). Grids of two
  or more columns keep equal sizes (round-14 P-1); a partial last row keeps the same cell size,
  left-aligned.
- **Rows** are one-column list items of natural height (refinement of round-14 P-1, RT-2).

### 3.1 Shell parts used by many pages (PG-0)

| Part | Rule |
|---|---|
| Alert strip, banner, header, bottom bar, footer | 2.1 and 2.7 |
| Local nav | Every airport page (2.4) and every corporate page (3.24) |
| Back link | One "‹ {parent}" above the h1 on third-level pages only, at both widths: help topic, guide, outlet, flight detail, news article, accessibility statement. Second-level pages rely on the local nav, the menus and the footer breadcrumb |
| Breadcrumb | Desktop only, at the top of the footer; breadcrumb JSON-LD stays in the page |
| h1 | One per page, equal to the destination's label in menus, tiles and Sections ("Facilities", "Transport", "Transit"; never "At the airport", "In the terminal" or "Transport to and from KLIA": the local nav already names the airport); no eyebrow above it. Hubs show the place's full name (P11). The page `<title>` may add the airport ("Transport at KLIA · Malaysia Airports") |
| Sources and dates | One closed disclosure per page, at the end of `<main>` (HO-4) |
| End-of-page credits | One line above the footer, only on pages that render a CC BY or CC BY-SA photograph or video, listing **every** such asset on the page (HO-8, D-4): "Photographs: {author} (CC BY-SA 4.0), {author} (CC BY 2.0) · Credits ›"; with more than 2 assets it reads "Photo credits for this page ›" and links to the page's group on `/credits`. Built by `<PageCredits ids>` (S0, `src/components/common/`). Public-domain and CC0 media get no entry. It counts as that screen's one small-print line |
| Reveal | Round-14 `Reveal` on blocks wholly below the fold; nothing on the first screen is hidden (round-14 M-T2) |

### 3.2 Home `/` (PG-1)

```
Phone 390, first screen (demonstration strip shown)   Desktop 1440, first screen
+--------------------------------------+     +----------------------------------------------------------+
| alert 44 · banner 32 · header 56     | 132 | alert · banner · header                          (136)   |
+--------------------------------------+     +----------------------------------------------------------+
|####### still photograph ############|     |############ video, full bleed (Pause) ##################|
| Check your flight,                   |     |     Check your flight,                                   |
| plan your journey.                   | 260 |     plan your journey.                                   | ≈ 560
| [Q Flight number, city or airline (>)]|     |     Every Malaysia Airports airport, in one place.       |
+--------------------------------------+     |     [Q Flight number, city or airline    ] (Search >)    |
|  (h2 "Explore", visually hidden)     |  16 +----------------------------------------------------------+
| [Flights  ][Terminal ][Facilities]   |     | Flights  Terminal  Facilities  Shops and  Lounges        |
| [         ][map      ][          ]   |     |          map                   food                      | ≈ 150
| [Shops and][Lounges  ][Transport ]   | 280 | Transport  Parking  Travel guides  Help   (one row of 9) |
| [food     ][         ][          ]   |     +----------------------------------------------------------+ fold 900
| [Parking  ][Travel   ][Help      ]   |
| [         ][guides   ][          ]   |
|          (≈ 97 px to spare)          |
| Home  Flights  (Search)  Journey Menu|  59, top at 785
+--------------------------------------+
```

The phone box model, which PG-T1 checks: 132 (strip, banner, header) + 260 (hero) + 16 (gap) + 280
(3 rows of 88 px tiles and two 8 px gaps) = 688 px, against the bar's top at 785 px.

| # | Block | Content | 390 | 1440 |
|---|---|---|---|---|
| 1 | Hero | Today's h1 in both languages: "Check your flight, plan your journey." / "Semak penerbangan, rancang perjalanan anda." (2 lines in each at 390; the Malay is not lengthened); desktop adds one line "Every Malaysia Airports airport, in one place."; **one** field that finds departures and arrivals ("Flight number, city or airline"; results list departures first, under one Demo line; "Search arrivals instead" goes); submit | 260 px with a still photograph (no Pause) | ≈ 560 px, video with Pause (round 11), poster still under reduced motion and below 48 rem (D-3) |
| 2 | **Explore** (the glance) | Visually hidden h2 "Explore" / "Teroka" in every state (the airport button shows the context; no "· Change" link). 9 equal tiles in display order: Flights, Terminal map, Facilities, Shops and food, Lounges, Transport, Parking, then Travel guides, Help (D-12). None chosen: the airport tiles link to the national pickers, Shops and food straight to `/kul/shop-dine` (one airport offers it), Travel guides to `/guides`, Help to `/help`. With an airport chosen, a tile for a section it offers links into it, and any other keeps its network link (2.2), so the grid never changes size or leads to an empty page | 3 × 3, cells ≈ 114 × 88 px | one row of 9 icons over labels |
| 3 | Departures | h2 "Departures at KLIA" in every state ("Departures at Penang" with Penang chosen; KLIA when the chosen airport has no board); one Demo line "Demo · Simulated, not live. About ›"; 5 board rows (round-14 row component, static preview, spec 5.10, the component B exports, 7.3); "All KLIA departures ›" to `/kul/flights` (or the chosen airport's board) | ≈ 720 | ≈ 640 |
| 4 | Choose your airport | h2 "Choose your airport."; 6 equal 3:2 photo tiles with name and code only: KLIA, Penang, Kota Kinabalu, Kuching, Langkawi, Subang; "All 39 airports ›" | 2 × 3, ≈ 730 | 3 × 2, ≈ 760 |
| — | Credits line, footer | | | |

**Gone:** the mode tabs, the notice card, the "Getting to the airport" and "Terminal guidance" cards,
"Services at KLIA now", the desktop "Departing now" card, the eyebrow, the visible video description,
Discover Malaysia's statistics, maps and gateway group, the journey section and its legend and sample
timeline, the concierge section, the shop-and-dine section (section 4.2).

**First screen** (once per path): phone **19** (shell 9, field, submit, 8 more tiles: the Flights tile
shares the bar's path) in 4 groups (the alert strip, the shell, the hero search, the grid); desktop
**23** (shell 11, Pause, field, submit, 9 tiles) in 4 groups. Budget 20 / 24. **Height:** ≈ 2,900 px
phone, ≈ 2,900 px desktop (budget 3,300 / 3,300).

### 3.3 Airport hub, full: KLIA `/kul` (PG-2)

```
Phone 390                                    Desktop 1440
+--------------------------------------+     +----------------------------------------------------------+
| banner 32 · header 56 ("Change")     |  88 | banner · header ("Change")                        (92)   |
| KLIA                      Sections v |  48 | KLIA                             Sections v  ( Flights ) |  52
| Kuala Lumpur International           |     |######## still photograph, the video's poster (≈ 400) ####|
| Airport                              |≈100 |   Kuala Lumpur International Airport                     |
| Sepang, Selangor · 22:46 airport time|     |   Sepang, Selangor · 22:46 airport time                  |
| [Flights ][Terminal][Facili- ]       |     +----------------------------------------------------------+
| [        ][map     ][ties    ]       |     | Flights  Terminal map  Facilities  Shops and food        |
| [Shops   ][Lounges ][Transit ]       | 280 | Lounges  Transit  Transport  Parking    (one row of 8)   | ≈ 150
| [and food][        ][        ]       |     | Meeting someone at KLIA >                                |
| [Transpo-][Parking ]                 |     +----------------------------------------------------------+ fold
| [rt      ][        ]                 |
| Meeting someone at KLIA >            |  48
| Home  Flights  (Search)  Journey Menu|
+--------------------------------------+
```

Phone: 88 + 48 + 100 + 16 + 280 + 8 + 48 = 588 px (636 with a status line), against the bar at 785.

| # | Block | Content | 390 | 1440 |
|---|---|---|---|---|
| 1 | Local nav | 2.4 | 48 | 52 |
| 2 | Title | h1 "Kuala Lumpur International Airport" (`type-display-md` on phones, 2 lines; `type-display-lg` on desktop); one line "Sepang, Selangor · {time} airport time" (the clock is a client leaf in a reserved slot, as today). A **status line** appears only when a notice is in effect today, as one sentence and "Details ›" to `/notices#notices-kul` (no provenance clause, no "Coming up" item) | plain block ≈ 100, no image on the first screen | the still photograph (the video's poster frame, no video, no Pause) ≈ 400 with the title over its scrim |
| 3 | **Everything at KLIA** (the glance) | Visually hidden h2; `airportNav(kul)`: equal tiles, icon and name, for every offered section in display order, then one row "Meeting someone at KLIA ›". The same list as the Sections panel (2.4). No flight field: the Flights tile, the local nav pill, the bottom bar and the board's own search cover it | 3 × 3 (last row 2) + the row | one row of 8 + the row |
| 4 | Next departures | h2 "Next departures."; one Demo line; 5 rows; "All KLIA departures ›" | ≈ 720 | ≈ 640 |
| 5 | **Good to know at KLIA** | h2; at most **3 rows**, each one fact with its tag, **the fact itself the link** to the page that owns it (no separate "Transport ›"); rules in HO-3. KLIA: "KL Sentral in 28 min by KLIA Ekspres: RM 55, RM 65 from 1 Jan 2027 [Official]" → Transport; "Long stay at most RM 32 a day [Estimated]" → Parking; "Changing terminals means leaving the secure area [Official]" → Transport `#between-the-terminals`. No shop count (it is promotion, not something to act on) | ≈ 300 | ≈ 240, 3 columns |
| 6 | About KLIA (closed) | Codes, classification, location, airlines, each with its tag; the KLIA Terminal 1 line, live chat, MYairports app; "All contacts ›" (`/help/contact`). The hub's sources are in the page's one Sources disclosure | 56 closed | 56 closed |
| — | Sources and dates, credits line, footer | | | |

**Gone:** the hero's eyebrow, terminal switch, "All airports" link and status provenance clause; Find
a flight and its Try chips; the tab strip; "At a glance"; "Services now"; "Notices for KLIA" (and the
Travel notices tile of the first draft); "Explore KLIA"; "What do you need at KLIA?"; "Services you
can book" (Fast Track, twice); "Official contacts" as 5 cards (section 4.4).

**First screen** (once per path): phone **18** (shell 8, local nav 2, 7 more tiles: the Flights tile
shares the bar's path, the Meeting row); desktop **21** (shell 10, local nav 3, 7 more tiles: the
Flights tile shares the pill's path, the Meeting row). Budget 19 / 23. **Height:** ≈ 2,400 px phone
(budget 2,800), ≈ 2,300 px desktop.

**Penang `/pen`** uses the same template: 6 tiles in two rows of 3 (Flights, Terminal map, Facilities,
Lounges, Transport, Parking), the "Meeting someone at Penang ›" row, then one plain line "Not in this
prototype yet: shops and food, transit. What we have so far ›" (→ `#gaps-pen`); Good to know from
Penang's facts (the bus 401E fare, the parking estimate); About Penang. **Kota Kinabalu `/bki`**:
Flights, Facilities, Lounges, Transit, Transport, Parking (two rows of 3), the Meeting row, "Not in
this prototype yet: terminal map, shops and food. What we have so far ›"; its Good to know includes
"Flying in from Peninsular Malaysia? Sabah has its own immigration check [Official]" → its Transit
page. First screen phone ≤ 17, desktop ≤ 20.

### 3.4 Airport hub, short: flights only, or flights and transit (PG-3)

For airports offering 1 or 2 sections (Kuching: Flights, Transit; Langkawi, Subang and 15 more: Flights).

| # | Block | Content |
|---|---|---|
| 1 | Local nav | Name and Sections (the panel lists 1 or 2 tiles) |
| 2 | Title | h1, place, airport time; status line only when a notice is in effect |
| 3 | Tiles | Flights (+ Transit where offered), equal tiles in one row |
| 4 | Next departures | 5 rows, one Demo line, "All {airport} departures ›" |
| 5 | Not yet here | One plain line: "Not in this prototype yet: maps, facilities, shops and food, lounges, transport, parking. What we have so far ›" (→ `#gaps-{code}` or `#gaps`) |
| 6 | About {airport} (closed) | Codes, location, "Where to check today": official website ↗, group line |

Height ≈ 1,600 px (budget 1,800). First screen phone ≤ 14, desktop ≤ 18.

### 3.5 Airport hub, directory only: Pangkor `/pkg` (PG-4)

```
+--------------------------------------+
| banner · header ("Change")           |
| Pangkor                              |  48, no Sections button
| Pangkor Airport                      |
| STOLport · Pangkor Island, Perak     |
| This prototype has this airport's    |
| name, code and location only.        |
| Where to check today                 |
|   Malaysia Airports website  ↗       |
|   Call +60 3 8777 0000 (group line)  |
| Airports with a full guide:          |
|   KLIA · Penang · Kota Kinabalu      |
| About Pangkor                      + |
+--------------------------------------+
```

No image, no tabs, no "0 notices" block, no coming-soon tiles or links, no empty 112 px section (a bug
today, removed), no unverified key-fact fields (About Pangkor keeps code and location, each tagged).
Height ≈ 1,300 px (budget 1,500). First screen phone ≤ 14, desktop ≤ 17.

### 3.6 Airport section page template (PG-5)

```
Desktop 1440                                                 Phone 390
+------------------------------------------------------+     +--------------------------------+
| shell (scrolls away on airport pages)                |     | shell (scrolls away)           |
| KLIA  T1                      Sections v ( Flights ) | 52  | KLIA  T1            Sections v | 48
|   Transport                          (type-display-lg)|     | Transport                      |
|   +----------------------------------------------+   |     | +----------------------------+ |
|   | THE ANSWER: card, tool, table, map or list   |   |     | | THE ANSWER                 | |
|   +----------------------------------------------+   |     | +----------------------------+ |
|   rows, one line each; a row opens to its details    |     | rows ...                       |
|   Sources and dates (12)                         +   |     | Sources and dates (12)       + |
+------------------------------------------------------+     | [bottom bar]                   |
| Home > KLIA > Transport (breadcrumb) · footer        |     +--------------------------------+
```

Rules for every section page:

- **PG-5a** No photo band, no eyebrow, no lead paragraph unless it carries an answer.
- **PG-5b** The answer (marked `data-answer`) starts on the first screen: its top is above 600 px at
  390 and above 700 px at 1440 (BU-T9).
- **PG-5c** Lists of more than one column are equal tiles; one-column lists are rows of natural height.
- **PG-5d** Facts keep their provenance tag inline (Official, Estimated, Suggestion), at most one per
  row; simulated values keep one Demo label per surface.
- **PG-5e** Warnings are said once per page, in one line, with a link to their full home.
- **PG-5f** "Not published" stays only where it says who to ask, once per kind (BU-6h).
- **PG-5g** One "Sources and dates" disclosure at the end (HO-4). It holds the gap link "What we have
  not checked at {airport} ›" (replacing the "What we have not verified", "Not in this directory" and
  "Not listed here" blocks).
- **PG-5h** The h1 is the section's label exactly (P11); at most 6 visible h2 blocks (BU-6i).

### 3.7 Flight detail `/[a]/flights/[flightId]` (PG-6)

| # | Block | Content and change |
|---|---|---|
| 1 | Local nav + "‹ Flights" | New: the page has no airport navigation today; map and shops become 2 taps away |
| 2 | Title | "AirAsia · Departure, 14 Dec"; h1 "AK 6336 to Penang" (kept) |
| 3 | Your next step | One sentence ("Be at KLIA Terminal 2 by 05:00" [Estimated]) and "See this step ›"; Fast Track leaves this card (it stays a step) |
| 4 | Flight status card | Demo label once; status, terminal, gate, times; "Check-in counters and aircraft" closed (Aircraft moves inside) |
| 5 | Actions | Save flight, Follow, More (Share, Add to calendar). The "My needs" button goes (it only jumped to block 6) |
| 6 | Personalise these steps | Closed (today 460 px open); it is "My needs" (also on `/journey`) |
| 7 | Your journey, step by step | The next 2 steps open, the rest as one-line titles, "Show all steps". Step 1 gains "New to flying from KLIA? Departing guide ›" (`/guides/departing`). Queue estimates sit in the security step with their Demo label (moved from the hub). Provenance tags stay on each open step; information boxes move inside each step's disclosure. The step list is `buildJourney` in `src/lib/journey/` (stream B, 7.2) |
| 8 | Delayed or cancelled? | One line: "Contact AirAsia. What to do ›" (help topic Flights and disruption) |
| 9 | Sources and dates | One disclosure |

"AirAsia at KLIA" goes (step 1 says the same). Height ≈ 3,300 px (budget 3,600). First screen phone
≤ 16, desktop ≤ 22.

### 3.8 Each airport section (PG-7)

**Flights board** `/[a]/flights` (the calm model; round 14 spec 5 unchanged except as stated)

| # | Block | Change |
|---|---|---|
| 1 | Local nav, Flights pill filled | Replaces band and tabs |
| 2 | h1 "Flights" | Visually hidden on phones (as today); on desktop the h1 alone, no lead |
| 3 | Departures / Arrivals | Kept. On the Arrivals view of KUL, PEN and BKI, one row above the list: "Meeting someone? ›" (to `/[a]/meeting`) |
| 4 | Search + **Filter** | The 4 status chips and the terminal choice move inside Filter (a sheet on phones, a popover on desktop); the chosen terminal is remembered as today and shown as "T1" in the local nav; Pause becomes an icon button in the board header |
| 5 | Demo label | One line, visible in every scrolled view (round 14). The second "Demo" pill in the board header goes |
| 6 | Board header | Date, "Updated 22:00", Earlier. "Refreshes every 30 seconds" goes |
| 7 to 8 | Rows, dividers, board footer, seamless loading | Unchanged (round 14) |

First screen phone ≤ 22, desktop ≤ 31 (budget 24 / 34). Round-14 F-T13 (rows above the phone bar) is
re-measured with the 48 px local nav in place of the band.

**Terminal map** `/[a]/map`

| # | Block | Change |
|---|---|---|
| 1 | Local nav | The band's terminal switch goes; the page's own T1 / T2 switch stays |
| 2 | h1 "Terminal map" + terminal switch | Kept |
| 3 | Map viewer | Level tabs (a "Level 5 ▾" select on phones), search inside the viewer bar, **Key** button (the 239 px key becomes a popover), zoom, locate. The "Schematic floor plan, not to scale" chip stays on the plan (a safety label) |
| 4 | List of places | Phone: the existing sheet. Desktop: a fixed-height side panel that scrolls inside itself (today a 9,813 px column makes the page 13,964 px). Places that have an outlet page link to it |
| 5 | Not on the plan (13), closed, at the end of the list | Rows with "Location as published"; replaces 13 cards and 4,133 px (Penang: 6,262 px, 58 % of the page) |
| 6 | Directions | Opens when a place is chosen or "Route here" is tapped |
| 7 | Sources and dates | "How this plan is drawn" in one sentence and "Official terminal map ↗" inside |

Height ≈ 2,700 px phone (KLIA), ≈ 2,300 px (Penang), about one screen plus the footer on desktop.
First screen phone ≤ 22, desktop ≤ 30.

**Facilities** `/[a]/facilities`

| # | Block | Change |
|---|---|---|
| 1 | h1 "Facilities" + search "Prayer room, ATM, baby care" + **Before security / After security / Both** switch (default Both) | The switch is new (the data has `zone: landside / airside`). Radio inputs and the shared `:has()` switch utility (S0, 7.3) hide the other side's place rows, so it works without JavaScript; with JavaScript the kind counts follow the switch. Places whose side is not published stay under both settings, marked "Side not published" |
| 2 | **One list of kinds**, as rows with counts; a row opens its places. **Every `FACILITY_CATEGORIES` value present for the airport and every kind in its services list gets a row**, so nothing is dropped. First the most looked for: Prayer rooms (5), Accessibility and assistance (5), Toilets ("ask at an information counter"), Baby care (4), Information counters; then ATMs (10), Money changers (18), SIM cards (7), Baggage services (6), Showers (5), Rest areas (9), **Calm rooms (2)**, Clinic (3), Pharmacy, Lost and found, Smoking rooms (3), Charging, Porters, Viewing areas, **Other (KLIA Jungle Boardwalk)**, Fast Track (moved from the hub, booking site ↗; ids `kul-t1-fast-track` and `kul-t2-fast-track`, 2.10), "Lounges and hotel ›" (a link to Lounges) | Merges the 22 cards and the 16 accordions of 78 places. Each place row shows **terminal and side of security** ("T1 · After security · Level 5, near gate C1"), hours only where known, "Show on map". The 3 "Not published" rows per card become one line per kind, only where it says who to ask. Counts are verified in B4 and recorded in the fix log |
| 3 | Sources and dates | One |

Height ≈ 3,000 px (budget 3,500). First screen phone ≤ 18, desktop ≤ 24.

**Transport** `/[a]/transport`

| # | Block | Change |
|---|---|---|
| 1 | h1 "Transport" | Lead line goes |
| 2 | Answer card "To KL Sentral" | KLIA Ekspres, non-stop · 28 min · RM 55 until 31 Dec 2026; RM 65 from 1 Jan 2027 [Official]. Its last line goes |
| 3 | Scam rule, one line | "Book taxis only at the coupon counters. Scam alerts ›" (today 432 px plus two copies inside cards) |
| 4 | Destination select + sort menu | "What matters most?" becomes a sort menu; the sort explanation and "Estimated unless marked otherwise" go |
| 5 | Options as rows (mode, fare, time, tag) | Each opens to hours, boarding point, payment, accessibility, operator ↗. Replaces 4 cards of 315 to 683 px. Every option keeps its record id as the row id (Penang's car rental keeps `transport-pen-car-rental`, 2.10) |
| 6 | "Driving? Parking at KLIA ›" | Replaces "Not covered here yet". Car rental moves to the gaps list at KLIA only, where no car-rental option is published; an airport with one keeps its row |
| 7 | **Between the terminals** (`#between-the-terminals`) | One warning line, "Changing terminals means leaving the secure area", 2 rows (train, shuttle), and one row "Inside Terminal 1: Aerotrain" (was 813 px). **The only copy on the site**; Transit links here |
| 8 | Sources and dates | |

Visible h2 blocks: 3 (To KL Sentral, all options, Between the terminals). Height ≈ 3,000 px. First
screen phone ≤ 16, desktop ≤ 22.

**Parking** `/[a]/parking`

```
Phone 390                                    Desktop 1440: one table
| Parking                  [Where I parked]|  | Car park     1 day  3 days  7 days  To terminal  Space now [Demo] |
| The most a stay can cost [Estimated]   |  | T1 car park  RM 52  RM 156  RM 364  3 min walk   Plenty          |
| ( 1 day | 3 days | 7 days | Other )    |  | Long Term    RM 32  RM 96   RM 224  shuttle      Plenty          |
| T1 car park          ≤ RM 52   >       |  | ...                                    [ Other dates ]           |
| Long Term Car Park   ≤ RM 32   >       |  | Rates not verified: check the official page before you park. ↗  |
| ...  (each row opens: to the           |
|  terminal, Space now [Demo])           |
| Rates not verified … official ↗        |
```

| # | Block | Change |
|---|---|---|
| 1 | h1 "Parking" + one chip "Where I parked" | The chip opens a sheet (today 884 px inline). The separate "Estimate your stay" chip goes: it is the switch's fourth option |
| 2 | **The answer.** Phone: a segmented switch **1 day / 3 days / 7 days / Other dates** (radio inputs styled as a switch; the shared `:has()` utility shows the chosen column, so the three fixed lengths work without JavaScript) and one row per car park with the price for that length; each row opens to "To the terminal" and "Space now" with its Demo label. "Other dates" opens the estimate form in place for exact dates (it needs JavaScript and is hidden when scripting is off); its result shows the figure, one line and the official link, and "What our sources say" moves into Sources. Desktop: one table, 4 car parks × 1 / 3 / 7 days, To terminal, and a Space now column headed with the Demo label, with an "Other dates" button that opens the same form | Merges "Prices at a glance", "Estimate your stay" (1,742 px) and the 4 car-park cards (3,129 px); each rate is printed once, not 3 times. Not A's 6-column table on a phone (rejected by the judges) |
| 3 | One line under the answer | "Rates not verified: check the official page before you park. Official parking information ↗" (replaces a note per row, per estimate and per card) |
| 4 | Sources and dates | The "Staying more than a day? Long Term Car Park ›" line goes: its row already carries the price |

Height ≈ 2,400 px. First screen phone ≤ 16, desktop ≤ 22.

**Shops and food** `/[a]/shop-dine` (the round-14 logo wall stays)

| # | Block | Change |
|---|---|---|
| 1 | h1 "Shops and food" | The eyebrow and the "Lounges and rest" chip go (Lounges is in Sections) |
| 2 | Search "Search 214 shops and restaurants"; Kind (All 214 / Shops 120 / Dining 94); **Category** beside it; **Filters** (terminal, **area**, side of security, open now, halal, sort) | "At a glance" (94 / 120 / 208) goes; one total everywhere: 214. **Category** leaves Filters and is visible, with counts: wrapping chips at 1440, one select at 390 (a row of about 10 chips would need a swipe or 3 lines on a phone); like Filters today it needs JavaScript, and without it every tile is shown. **Area** is new: the building area of each outlet ("Main terminal", "Contact pier", "Satellite Building, C gates"), derived from the outlet's `mapPoint` and the floor-plan zone (`g-satellite` and so on). Shown per terminal only if at least 80 % of its outlets have an area; the rest are listed under "Area not published"; the coverage goes in the fix log |
| 3 | A–Z bar, sticky | Kept |
| 4 | **The logo wall.** First view: the first 24 tiles of the chosen Kind and Category in A–Z order (A–Z of all 214 for All), then "Show all 214, A to Z". Tiles 25 to 214 are in the server HTML inside one `hidden="until-found"` group marked `data-reveal-group`; the button removes `hidden` (with JavaScript); A–Z letters (anchors), find-in-page and fragment links reveal it where the browser supports `until-found` (it fires `beforematch` and removes `hidden`). With scripting off, the `@media (scripting: none)` rule in `globals.css` (S0) shows the whole group, so a reader without JavaScript sees all 214 as in round 14, in every browser. Any filter or search shows every match | D-2 reverses round-14 D-14 (all 214 at once, 32,109 px). The page stays `ensureStatic = 'navigation'` (J4). Round-14 S-T1 (equal tiles) applies to every tile once revealed |
| 5 | Sources and dates | "What the sources tell us" (1,123 px of coverage counts) moves to About this prototype |

Height ≈ 3,600 px first view (budget 4,100). First screen phone ≤ 22, desktop ≤ 32.

**Outlet** `/[a]/shop-dine/[outlet]`: "‹ Shops and food" and the local nav; h1 with one meta line
("Fashion · KLIA Terminal 1 · After security · Open until 00:00"); logo plate ≈ 120 px (was 239);
description in 2 lines; actions Show on floor plan and Save; details Where and Hours only ("Halal: Not
published", "Price: Not published" and the repeated side-of-security row go); Sources closed (open
today); "More in Fashion" as one row. ≈ 2,300 px. First screen phone ≤ 15, desktop ≤ 20. All 8 outlet
pages sit past the first 24 tiles (Eraman 41, Gateway 73, Kapten Batik 98, Paul 146), so each is
reached by "Show all" or its letter (one tap, BU-3) or from the map's place list.

**Lounges** `/[a]/lounges`

| # | Block | Change |
|---|---|---|
| 1 | h1 "Lounges" + one sentence: "Access and prices are set by each lounge; check with your airline or the lounge." | Replaces 29 "Access rules not published" and "Price: Not published" lines |
| 2 | KLIA Terminal 1 · After security (8): lounge tiles (plate, name, location, hours, Show on map, operator ↗) | The 6 curated places (Plaza Premium Lounge, Plaza Premium First, the three Malaysia Airlines Golden Lounges, Sama-Sama Express) and the 2 that today appear only in Malaysia Airports' list: **KLIA Global Lounge** and **Travel Club Lounge & Bar** (both Satellite) |
| 3 | KLIA Terminal 1 · Location not confirmed (2): rows | Kepler and DaySleeper; were 1,161 px of cards |
| 4 | KLIA Terminal 2 · After security (2) | Travel Club Lounge (curated) and **Malaysia Healthcare Concierge & Lounge** (from Malaysia Airports' list) |
| 5 | KLIA Terminal 2 · Before security, as Malaysia Airports lists it (1) | **Sama-Sama Express** (Terminal 2 listing) |
| 6 | "Between flights? Rest airside or landside ›" (Transit) | The 861 px explainer moves to Transit |
| 7 | Sources and dates | |

The second list ("Lounges and rest Malaysia Airports lists", whose cards say "Also described above")
goes: its 4 entries without that link are placed above, and the rest were copies. Where the two lists
disagree (Malaysia Airports lists Plaza Premium Lounge before security; the curated record says after),
the row keeps the curated location and its disclosure says "Malaysia Airports lists it before security".
Nothing is dropped (PG-T12 checks every name). ≈ 3,600 px. First screen phone ≤ 16, desktop ≤ 22.

**Transit** `/[a]/transit` (offered at KUL, BKI, KCH; 2.5)

| # | Block | Change |
|---|---|---|
| 1 | h1 "Transit" | No lead, no photo |
| 2 | Planner (arrive T1 / T2, international / domestic, next flight, tickets, time between flights) | Kept; the verdict summary above the form goes (the result follows it) |
| 3 | Your plan: verdict [Estimated], 3 steps, "Confirm the minimum connection time with your airline", "How we estimate it" (closed) | The "status not available" box goes |
| 4 | When the plan changes terminals: "You change terminals. How ›" | Links to Transport `#between-the-terminals`; the identical 2,037 px block goes |
| 5 | Long layover: "Lounges and rest at KLIA ›" + 2 facts (valid travel documents, Malaysia Digital Arrival Card) | The 3 lounge cards go |
| 6 | Rest airside or landside? (moved from Lounges) | |
| 7 | If your first flight is late: one card + "Your rights during delays ›" | Was 1,430 px |
| 8 | Sources and dates | The legend goes |

Visible h2 blocks: 5. ≈ 3,800 px. First screen phone ≤ 16, desktop ≤ 22.

### 3.9 Sections at smaller airports (PG-8)

Penang and Kota Kinabalu use the KLIA templates with their own facts. Differences:

- Penang map: the 6,262 px unplaced list becomes the closed "Not on the plan" group.
- Kota Kinabalu and Kuching transit (offered): h1 "Transit"; the airport's transfer facts as rows with
  their tags (Kota Kinabalu: the Sabah immigration check on domestic arrivals, the entry slip, leaving
  Sabah on a domestic flight; Kuching: leaving Sarawak on a domestic flight); "If your first flight is
  late ›"; "Connections anywhere: the basics" (closed). No planner (it is KLIA's). ≈ 1,800 px.
- Penang, Langkawi and Subang transit pages are no longer offered (2.5). Their URLs keep answering
  with a short page, `noindex` and out of the sitemap: h1, one honest line ("We have no verified
  transfer information for Penang yet"), "Connecting at KLIA? ›", "If your first flight is late ›",
  and "Connections anywhere: the basics" (closed). ≈ 1,400 px.
- Penang lounges: the explainer moves to Transit (KLIA), linked once.
- Kota Kinabalu's second empty state (its map page) becomes the one coming-soon template (3.11).

### 3.10 Meeting someone `/[a]/meeting` (new; KUL, PEN, BKI) (PG-9)

Published only where `hasMeetingPage(airport)` (S0, `src/lib/nav/`) is true: at least 4 of the 7
rows have facts about that airport (KUL, PEN and BKI today); a unit test proves it agrees with B's
`meetingRows`. It is not a registry section (`AIRPORT_SECTION_IDS` is unchanged). Any other airport's
`/meeting` renders the designed 404 through a guard in the page (`MissingPage`), keeps
`ensureStatic`, and is never linked.

| # | Block | Content |
|---|---|---|
| 1 | Local nav + "‹ Flights" | |
| 2 | h1 "Meeting someone" + one line "Everything for the person waiting, in the order you need it." | |
| 3 | The answer: 7 rows of natural height, each a one-line answer drawn from the page that owns the fact, its tag, and a link: **Is the flight in?** (Arrivals board) · **Getting there** ("KLIA Ekspres from KL Sentral, 28 min" [Official] → Transport) · **Short-stay parking** (the parking estimate [Estimated] → Parking) · **Where to wait** (the arrival hall line from the Arriving guide [Estimated] → Terminal map, arrivals level) · **Food while you wait** ("Cafés and restaurants before security" → Shops and food filtered to before security) · **Facilities** ("Prayer rooms, baby care, ATMs" → Facilities) · **If they need assistance** ("Help is booked through the airline" → `/accessibility`) | A row whose fact is missing is left out |
| 4 | Sources and dates | |

≈ 2,200 px. First screen phone ≤ 18, desktop ≤ 24. Reached from the Flights menu, the hub's Meeting
row, the Sections panel, the board's Arrivals view, the Arriving guide's "Being met?" step and the
footer.

### 3.11 Coming-soon section page `/[a]/{section}` not offered (PG-10)

One template, modelled on today's short Kota Kinabalu map page. It is `noindex, follow` (as today),
out of the sitemap and not linked from navigation; it answers direct and legacy traffic.

| # | Block | Says |
|---|---|---|
| 1 | Local nav | As the airport's |
| 2 | h1 and one sentence | "Shops and food at Penang" · "Not in this prototype yet." |
| 3 | Ready at | One line: "Ready at: KLIA ›" (each a link) |
| 4 | Where to check today | Official website ↗, group line, "Ask the concierge ›" |

Gone: the 240 px photo and its credit, "Not here yet", "What this page will show" (the roadmap moves to
About this prototype, "What production would need"), "Ready now for {airport}" (Sections lists it),
the 3 large photo cards. ≈ 1,400 px. First screen phone ≤ 14, desktop ≤ 18.

### 3.12 National pickers `/flights`, `/map`, `/facilities`, `/transport`, `/parking`, `/shop-dine`, `/lounges`, `/transit` (PG-11)

```
+--------------------------------------+
| banner · header                      |
| Terminal map                         |  type-display-lg
| Choose an airport.                   |
| [KLIA             ] [Penang        ] |  equal tiles: name + one value line
| Terminals 1 and 2,  3 levels,        |
| every level         10 places        |
| Not yet at the other 37 airports.    |  one plain sentence
| [bottom bar]                         |
+--------------------------------------+
```

- h1 equal to the section's label; one line "Choose an airport."; the airports that offer it as equal
  tiles with a name and **one value line** computed from the content (a count of what the site lists,
  so untagged: "7 levels", "4 car parks", "214 shops and restaurants"; Transit: "Connection planner",
  "3 notes on documents"); then one plain sentence, "Not yet at the other N airports." (no list of
  coming-soon links). Choosing sets the airport and goes to that section, as these pages do today.
- `/flights`: h1 "Flights", then the flight field ("Find a flight"), then its 21 airports as 6 tiles
  (KLIA, Penang, Kota Kinabalu, Kuching, Langkawi, Subang) and 15 rows; "No board yet at 18 airports."
  as one sentence. Its demo note goes (it shows no flights until a search, whose results carry one
  Demo line).
- `/transit` (new): KLIA, Kota Kinabalu, Kuching.
- `/shop-dine`: one airport today, so navigation skips it (2.3); the page still answers, `noindex`,
  with its one tile.
- Gone: the video and photo heroes (7 Pause buttons), the helper sentence, the visible video
  descriptions, the 1,412 to 1,968 px coming-soon map panel, "Why some airports are coming soon".
- ≈ 1,300 px (`/flights` ≈ 1,900). First screen phone ≤ 14, desktop ≤ 18. Today's phone first screen
  shows no airport at all.

### 3.13 All airports `/airports` (PG-12)

1. h1 "All 39 airports"; the search field directly under it; a Filter button (state, type).
2. International (5): photo tiles; the KLIA tile is one airport ("Terminals 1 and 2").
3. Domestic (17): rows with one badge each (Flights only, Directory only).
4. STOLports (17): closed at both widths.
5. Map: "Show on a map" closed on phones; on desktop the figure sits beside the lists. **This is the
   Malaysia map's only home on the site** (today it is on 9 of 14 audited pages).

"Start with" (a copy of the KLIA tile) and the eyebrow go; the legend shrinks to the badges. The first
draft's "By section" table is not added: the pickers are the one per-section index (P6). ≈ 2,700 px.
First screen phone ≤ 15, desktop ≤ 18.

### 3.14 Help centre `/help` (PG-13)

```
Phone 390                                    Desktop 1440
| Help                                 |     |              How can we help?                        |
| [Q Delay, lost item, wheelchair    ] |     |   [Q Delay, lost item, wheelchair, arrival card    ] |
| [Flights and][Delayed or][Lost     ] |     |  [Flights and disruption][Delayed or damaged bags]   |
| [disruption ][damaged b.][property ] |     |  [Lost property][Terminals][Parking and transport]   |
| [Terminals  ][Parking  ][Assist-   ] |     |  [Assistance][Feedback][Scam alerts][Contact]        |
| [           ][and trans][ance      ] |     |  3 x 3 equal tiles                                   |
| [Feedback   ][Scam     ][Contact   ] |     |  Common questions (6 rows)                           |
| [bottom bar]                         |     |  Call Malaysia Airports +60 3 8777 0000 · All contacts›|
| Common questions                     |
|  Delayed or cancelled? Your airline  |
|  handles it                        > |
|  ... 6 rows                          |
| Call Malaysia Airports · All contacts|
```

| # | Block | Content |
|---|---|---|
| 1 | h1 "Help" (desktop "How can we help?") + search | The search is fully on the first screen (today half behind the bar) |
| 2 | **9 topics**, equal tiles | Flights and disruption, Delayed or damaged bags, Lost property, Terminals and finding your way, Parking and transport, Assistance and accessibility (`/accessibility`), Feedback and complaints, Scam alerts, Contact Malaysia Airports. Moved up from y = 1,632. "About this prototype" and "Privacy and your data" stop being topics (redirects, 2.10) |
| 3 | Common questions | 6 rows; the first is "Delayed or cancelled? Your airline handles it ›" (links built by `faqHref`) |
| 4 | One contact row (`id="contacts"`) | Group line + "All contacts ›" (replaces the 250 px call card, the 1,345 px contact list and the official-pages block) |

Gone: the scam card (a tile), "Who handles what" (inside each answer), "If it is not resolved" (moves
to `/help/feedback`), the contact list (identical to `/help/contact`), "Official pages" (each link
moves into its topic), the legend. ≈ 2,300 px. First screen phone **18** (shell 8, search, 9 tiles),
desktop **20**.

### 3.15 Help topic `/help/[topic]` (8 topics) (PG-14)

"‹ Help"; h1 and one line; questions as accordions, each answer opening with who handles it; "Related:
{guide} · {guide}" as one line; **one exit row, the same as the help centre's: "Still need help? Call
Malaysia Airports · All contacts ›"**, so a reader whose question was not answered is never at a dead
end; Sources and dates. Gone: the eyebrow, "Who handles what" as a block, the legend (525 px), the
"Still need help?" card, "Other help topics" (10 links). ≈ 1,900 px. First screen phone ≤ 14, desktop
≤ 18. The questions of the three redirected topics move, each keeping its id: About this site's to
About this prototype; Privacy's to `/privacy`; Accessibility's to `/accessibility` (CM-T5, CM-T7).
The topic `/help/baggage` is labelled "Delayed or damaged bags" (D-18).

### 3.16 Contact Malaysia Airports `/help/contact` (the one contact page) (PG-15)

h1; one line ("For bookings, flight times and bags, contact your airline first."); channels as rows,
the first the group line (tap to call): group line, email, KLIA Terminal 1 and corporate office line,
live chat, MYairports app, feedback website; then `#corporate-office`: the corporate office address
[Estimated] and "Investors: privately held since February 2025. Ownership ›"; Sources and dates. Gone:
the repeated h2, the 3 "Hours and scope not published" lines, the one question that repeats the
channels, the circular "Official contacts" card. `/corporate/contact` redirects here. ≈ 1,700 px.
First screen phone ≤ 14, desktop ≤ 18.

### 3.17 Travel notices `/notices` (PG-16)

1. h1 "Travel notices" and the list at once, grouped by place under h2s with ids (`#notices-network`,
   `#notices-kul`, `#notices-pen`, …): notices in effect and coming up, each a row that opens.
2. "Past notices (1)", closed.
3. The demonstration panel (`id="demo-critical-alert"`, round 14), after the list, two lines, with its
   Demo label (its text is S0's, in `src/components/alerts/demo-alert-panel.tsx`); the strip's
   "Details" still lands on it with the `:target` ring.

Gone: the counts card; the filters (they return automatically above 10 notices); the notice "Flight
information on this site is simulated" (a site disclaimer: every board labels itself); the legend.
≈ 1,600 px. First screen phone ≤ 15 with real notices visible (today none on the phone's first screen),
desktop ≤ 18.

### 3.18 Travel guides `/guides` (PG-17)

h1 "Travel guides" and one line; 12 equal compact tiles (name and a step count, ≈ 110 px) under 4
small headings: Before you fly (First time flying, Departing, Check-in and bag drop, Security,
Packing and bags), Borders and arriving (Immigration and customs, Arriving), Extra needs (Families,
Reduced mobility, Hidden disabilities, Older travellers), Changing planes ("Transit at KLIA" →
`/kul/transit`, the section's label with its airport). Gone: the moving photograph and its Pause, the
CC0 credit (needs none), the scope chips, the "Your own timeline" and "Something gone wrong?" promo
cards, the legend. ≈ 2,200 px. First screen phone ≤ 18, desktop ≤ 24 (all 12 tiles at 1440).

### 3.19 A guide `/guides/[topic]` (PG-18), here Departing

| # | Block | Change |
|---|---|---|
| 1 | "‹ Travel guides", h1, one line | No photograph on phones; desktop keeps one still if it is credited by the end-of-page line; no "6 steps", no eyebrow, no "On this page" for 3 sections |
| 2 | Before you leave home: 3 steps, each with its tag | Kept |
| 3 | At the airport: 3 steps | The 4 KLIA notes that repeat steps 4 and 5 merge into them, keeping their extra detail (the bus when the Aerotrain is closed) |
| 4 | At specific airports | Closed rows by airport ("At KLIA (3)", "At Penang (1)", "At Kota Kinabalu (1)", "At Kuching (1)"), natural height (today 11 notes of 394 px each, 4,530 px). The 2 parking notes move to the KLIA and Penang parking pages |
| 5 | For your airport | One line: "For your airport: KLIA › Penang › Kota Kinabalu ›" (to each hub) |
| 6 | Sources and dates | One list, each source numbered by step, "Checked 16 November 2026" (replaces 18 per-step toggles) |
| 7 | Related | 3 text links (was 1,788 px of cards and a help card) |

Departing ≈ 3,700 px; Security ≈ 4,300 px ("Applies to: International flights" said once under its
heading, not 5 times). The Arriving guide's "Being met?" step (`#meeting-point`) gains one line:
"Meeting someone at: KLIA › Penang › Kota Kinabalu ›" (to the meeting pages). The guide `/guides/baggage`
is labelled "Packing and bags" (D-18). First screen phone ≤ 14, desktop ≤ 18.

### 3.20 My journey `/journey` (PG-19)

1. h1 "My journey" and one sentence.
2. Find a flight (the search field).
3. Saved flights (each with its Demo label, HO-2).
4. Where I parked.
5. **My needs** (`id="my-needs"`, moved from `/accessibility`; it feeds the timeline).
6. Saved places: one line while empty.
7. "Saved on this device only."

≈ 1,900 px. First screen phone ≤ 15, desktop ≤ 18.

### 3.21 Search `/search` (PG-20)

h1 "Search", the field, and when empty the palette's 6 quick links (today an empty prompt). Results
grouped as in the palette; flight results under one Demo tag, and the flights demo footnote only when
flights are listed. ≈ 1,700 px.

### 3.22 Concierge `/concierge` (PG-21)

h1 "Ask the concierge" and one line; "Answering for: KLIA ▾"; the field and Ask; 4 suggested questions
and "More questions" (closed, the other 7); "How answers are put together" (closed; the privacy detail
and the label definitions link inside); one contact row ("Contact Malaysia Airports ›"). Answers about
flights and queues keep their demonstration banner (HO-2). Gone: the second privacy section, the
legend, the sources disclosure under the contacts. ≈ 2,000 px. First screen phone ≤ 15, desktop ≤ 18.

### 3.23 Offline access `/offline` (PG-22)

h1 and one line; connection state; one merged list "Works without a connection / Needs one"; 4 rows
"Before you lose signal" (Your journey, Your airport, Travel guides, Help). Linked from the footer and
the phone Menu's "About this site" for the first time. ≈ 2,000 px.

### 3.24 Corporate local nav (PG-23)

```
Desktop:  | Malaysia Airports                                            Sections v |  52 sticky
Phone:    | Malaysia Airports                                Sections v |  48 sticky
```

On every corporate page, the overview included (LN-1e). It follows the airport local nav's rules
(2.4): on corporate pages the global header scrolls away, the local nav sticks, and scrolling up
brings the header back (D-8), so the sticky stack is 48 px on a phone and 52 px on desktop, never
header plus local nav plus an "On this page" bar. "Malaysia Airports" links to the company overview;
Sections opens all destinations as a grid: Company overview, About, Leadership, Our airports, Business
with us, Sustainability, Careers, Media centre, Governance, Contact Malaysia Airports
(`/help/contact#corporate-office`), plus "Malaysia Airports website ↗" (the official site). "‹ Passenger site"
goes (the logo is the passenger site). The "Malaysia Airports corporate" eyebrow and the "An
independent concept…" card (24 pages) go.

### 3.25 Company overview `/corporate` (PG-24)

| # | Block | Content |
|---|---|---|
| 1 | Local nav | As 3.24, Sections visible (LN-1e) |
| 2 | Title | h1 "Malaysia Airports" (a hub: the place's name, P11); one line "The company that runs Malaysia's airports." Phone: no image; desktop: one still (no video, no Pause) |
| 3 | **The 9 sections**, equal tiles (icon and name) | About, Leadership, Our airports, Business with us, Sustainability, Careers, Media centre, Governance, Contact Malaysia Airports. Moved up from y = 3,422 |
| 4 | In numbers | One row: "104.4 million passengers in 2025 · 39 airports · 63.3 million at KLIA [Official] · As of 20 January 2026"; "Our airports ›" |
| 5 | Latest news | 3 rows (date, title); "Media centre ›" |

Gone: slogans (About is their home), the leaders block (Leadership), "Travelling?", the disclaimer
card. ≈ 2,200 px. First screen phone ≤ 19 (shell 8, local nav 2, 9 tiles), desktop ≤ 21.

### 3.26 Corporate pages (PG-25)

Shared: local nav; h1 and one line; the content; one Sources and dates (per-fact "As of" dates go into
it; where all figures share a date, one "Figures as of …" line under the heading); no disclaimer card,
no eyebrow, no photo hero. Lists open the same way on phone and desktop (no page is taller on desktop,
BU-1). "On this page" chip rows scroll with the page (never sticky).

| Page | Blocks after the change | ≈ phone |
|---|---|---:|
| About | "On this page" (5 chips); History: the latest 4 milestones, "13 earlier, 1992 to 2025" closed; What the company does; Ownership: 3 rows + "Privatisation details" closed; Vision, brand promise and values (their only home); Group companies (5), Operating Agreements (5), Awards (4) closed; "Leadership ›" | 4,600 (today 10,349; desktop 10,945) |
| Leadership | Tabs Board (11) / Management (18); round-14 4:5 portraits; "Board committees (7)" closed in the Board tab; one source line at the end | 3,600 (12,428) |
| Our airports | One sentence on how the 39 are classified ("Browse all 39 airports ›"); the 5 international airports; the Senai, Kerteh and Tanjung Manis note; "How busy" as **one row of 4 figures** (104.4 million passengers in 2025, 63.3 million at KLIA, 153.3 million across the group, and the Istanbul figure of over 48 million), its only home; Building the network (3 projects, 2 lines each) | 3,800 (7,874) |
| Business with us | The fake-vendor warning in 2 lines; 7 equal tiles (title, one line); "Start a conversation: Contact ›". The 7 "Dedicated channel: Not published" rows and 2 "Nothing further" entries go | 2,300 (7,224) |
| Careers | The portal card with two lines: "Programmes are listed on the portal" and "Apply only through the official portal; never pay a fee" | 1,500 (4,151) |
| Governance | Whistleblowing; Anti-bribery; "Ownership and board ›", "Operating Agreements ›" as links; Annual reports: 2023 open, "2014 to 2022" closed. The privacy card, scam card and company number go (the number to About's sources) | 2,500 (7,309) |
| Media centre | One line; 14 news items as compact rows (date, tag, title; natural height, ≈ 110 px, not 474); Traffic statistics after them (latest 3 + "All 14 periods" closed) | 2,900 (12,083) |
| News article | "‹ Media centre"; h1, date, tag; body; "Airports in this story" chips; sources closed; 3 "More news" links. The second back link and the disclaimer card go | 2,200 (4,940) |
| Sustainability | Targets (3 rows); the accreditation table; "Sustainability news (3) ›". The "not published" box goes | 2,400 (6,397) |
| Contact | 308 to `/help/contact#corporate-office` | — |

First screen phone ≤ 15, desktop ≤ 18 on every corporate page.

### 3.27 Assistance and accessibility `/accessibility` (PG-26)

The short assistance hub. h1 "Assistance and accessibility", one line, "On this page" (4 chips,
scrolls with the page); **Ask for assistance** (through your airline, 3 steps; through the airport;
"Contact Malaysia Airports ›"; and one line "Tell us your needs: My journey › My needs", to
`/journey#my-needs`); **Guides** as two rows, "Reduced mobility and wheelchair assistance ›" and
"Autism, ADHD and other hidden disabilities ›" (the step-by-step content lives only in the guides; the
Butterfly Effect stays in the hidden-disabilities guide); **Accessible facilities** (step-free routes
on the map; assistance services; accessible toilets: ask at an information counter; one row "Calm
rooms (2) ›" to Facilities; Penang and Kota Kinabalu links); **Display settings** (`id="settings"`, the
display panel's home); the two questions from the redirected help topic (their ids kept);
"Accessibility statement ›" (`id="statement"`). Gone: the 4 contact cards, the paragraph copied word
for word from About this prototype (and its `#not-published` block; links re-pointed, 2.10), the
legend; My needs moves to `/journey`; the formal statement moves to its own page. ≈ 4,200 px (today
13,002).

### 3.28 Accessibility statement `/accessibility/statement` (new) (PG-27)

"‹ Assistance and accessibility"; h1; "Last reviewed 6 December 2026"; the WCAG 2.2 AA aim; keyboard
focus; moving headings; terminal plans; "How we test and known limitations" (closed); the
accessibility and performance targets (moved from About this prototype); "Report a problem: Contact ›".
≈ 3,600 px. The footer's and the phone Menu's "Accessibility statement" link here.

### 3.29 About this prototype `/about-this-prototype` (PG-28)

The one provenance page. h1, one line, "On this page" (scrolls with the page):

1. What this is and is not.
2. Real and demonstration data (the table of 10 areas, plus the critical-alert example row).
3. **What the labels mean** (`#labels`): the only definition of Official, Estimated, Suggestion and
   Demonstration data on the site; every Sources disclosure links here.
4. How facts were sourced (5 short points) and **Source coverage** (moved from the shops page).
5. **What we have not checked** (`#gaps`): 6 airports, each closed (`#gaps-kul`, `#gaps-pen`, …;
   today 4,913 px open), and one closing paragraph for the airports without an entry. It receives the
   accessibility "Not published yet" paragraph, the KLIA car-rental gap and every page's "What we have
   not verified" block.
6. What production would need (closed): includes the coming-soon roadmap ("What this page will show")
   and the privacy production intentions.
7. Known limitations (bullets).
8. How this prototype was built: "Design system ›" (the only link to it).

The questions of the redirected "About this site" topic sit in the sections they answer, each with
its FAQ id. ≈ 6,500 px (budget 7,000).

### 3.30 Privacy `/privacy` (PG-29)

In short (4 bullets); Clear your data (actions); What we measure (its toggle and 2 lines); What the
concierge sends (3 lines); "What is stored on this device (10 keys)" closed; Malaysia Airports' own
privacy notice ↗; the questions from the redirected help topic (their ids kept). Production intentions
move to About this prototype. ≈ 4,000 px.

### 3.31 Terms `/terms` (PG-30)

Unchanged text; the card frame goes, so it reads as a document.

### 3.32 Photo and video credits `/credits` (PG-31)

A short note on whose photographs these are; the Malaysia Airports name and logo; map data; then every
group closed behind its heading and count ("Penang · 8 photographs", "Airline and shop logos · 51",
"Video · 4 clips"), with an anchor per asset (`creditAnchor(imageId)`, S0); and, for each page that
shows more than 2 credited assets (the home, `/airports`, Leadership and any other the manifest
computes), a closed **page group** (`#for-{page}`) listing them, which that page's credits line links
to; the typeface line. The full licence text stays in the HTML. ≈ 2,300 px (today 34,573).

### 3.33 Design system `/design-system` (PG-32)

Unchanged: `noindex`, disallowed in `robots.txt`, not in the sitemap. It leaves the footer of every page
and keeps one link, from About this prototype. In integration it gains specimens of the new parts
(menu panel, local nav, Sections panel, tile grid, answer row, Sources and dates, phone footer).

### 3.34 Not found `[...rest]`, `not-found`, `global-not-found` (PG-33)

The designed 404 keeps its message and gains the home's Explore grid (9 tiles) and the search field
as its body, so a lost visitor sees every section at once. `src/app/global-not-found.tsx` (outside
`[lang]`, stream A) carries the concept banner and the footer's legal paragraph like every other page
(HO-T1).

### 3.35 Summary of first screens and heights

| Page | Height 390, today | Height 390, ≈ after | Budget | First screen 390 today → ≈ | First screen 1440 today → ≈ |
|---|---:|---:|---:|---|---|
| Home | 10,422 | 2,900 | 3,300 | 21 → 19 (8 of them the grid) | 28 → 23 |
| KLIA hub | 9,591 | 2,400 | 2,800 | 13 → 18 (8 the grid and row) | 34 → 21 |
| Penang hub | 8,159 | 2,300 | 2,800 | 11 → 17 | 32 → 20 |
| Pangkor hub | 5,698 | 1,300 | 1,500 | 11 → 14 | 24 → 17 |
| National picker | 5,439 to 6,390 | 1,300 | 1,500 | 10 → 11 | 19 to 20 → 13 |
| `/airports` | 8,105 | 2,700 | 3,100 | 12 → 15 | 25 → 18 |
| Board (on load) | 5,602 | 4,400 | 5,000 | 24 → 22 | 41 → 31 |
| Flight detail | 6,856 | 3,300 | 3,600 | 10 → 15 | 27 → 20 |
| Terminal map | 8,791 | 2,700 | 3,100 | 14 → 20 | 29 → 28 |
| Facilities | 12,712 | 3,000 | 3,500 | 16 → 17 | 29 → 22 |
| Transport | 9,616 | 3,000 | 3,500 | 12 → 14 | 27 → 20 |
| Parking | 9,732 | 2,400 | 2,800 | 13 → 15 | 28 → 20 |
| Shops and food (first view) | 32,109 | 3,600 | 4,100 | 14 → 20 | 28 → 30 |
| Lounges | 11,645 | 3,600 | 4,100 | 11 → 13 | 24 → 18 |
| Transit (KLIA) | 11,921 | 3,800 | 4,400 | 11 → 15 | 24 → 21 |
| Coming-soon section | 5,310 | 1,400 | 1,600 | 12 → 12 | 25 → 15 |
| Help centre | 11,081 | 2,300 | 2,600 | 12 → 18 (9 the topics) | 23 → 20 |
| Travel guides | 9,867 | 2,200 | 2,550 | 12 → 14 | 22 → 23 (all 12) |
| Departing guide | 11,363 | 3,700 | 4,300 | 12 → 13 | 22 → 16 |
| Notices | 4,538 | 1,600 | 1,850 | 8 → 13 | 21 → 17 |
| Company overview | 9,197 | 2,200 | 2,550 | 11 → 19 (9 the sections) | 27 → 21 |
| About this prototype | 15,041 | 6,500 | 7,000 | 15 → 13 | 24 → 16 |
| Credits | 34,573 | 2,300 | 2,500 | 8 → 10 | 20 → 13 |
| Phone footer (every page) | 1,818 | 650 | 700 | | |

Where a first-screen count rises, it rises because the page's complete set (sections, topics,
notices) is now visible before the first choice, which is the owner's point 2; groups fall to 3 or 4
everywhere.

---
## 4. Cut and move list: every audited block, and where it lives now

### 4.0 How to read it

- IDs are the audits' own, prefixed by file: **SH-** `audit-shell-home.md` (S shell, F footer, H home,
  N national pages, A `/airports`, SR / CN / JO / OF search, concierge, journey, offline); **AP-**
  `audit-airport.md` (C chrome; KH hub 4.1; FB board 4.2; FD flight detail 4.3; MP map 4.4; FA
  facilities 4.5; TR transport 4.6; PK parking 4.7; SD shops 4.8; OU outlet 4.9; LO lounges 4.10; TS
  transit 4.11; PN Penang 4.12; KK Kota Kinabalu 4.13; PG Pangkor hub and CS coming-soon pages 4.14;
  numbers follow the rows of each table); **HC-** `audit-help-corp.md` with its own IDs (HC help hub,
  T topic, C help contact, G guides, D departing, S security, NO notices, CO … SU corporate, AP about
  this prototype, AC accessibility, PR privacy). Proposal A renamed four HC groups (HK, SG, ABP, ACC);
  this list uses the audit's names.
- Verdicts: **Keep**; **Shorten** (same content, less of it); **Collapse** (closed on the same page);
  **Merge** (into another block on the same page); **Move** (to another page or menu, named);
  **Remove** (with the reason nothing is lost).
- CM-T5 turns **every row whose "Now lives at" names a destination**, whatever its verdict (Remove,
  Shorten and Collapse included), into a check: a canary fact from the block must be found in the HTML
  of the place it names. CM-T8 adds a fact inventory, so a fact dropped silently also fails.
- Labels follow D-18 ("Delayed or damaged bags", "Packing and bags", "Company overview"); "Sections"
  is the local nav's panel; sections are listed in the display order of 2.5.

### 4.1 Shell and footer

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| SH-S1 Alert strip | Keep, shorten | A real critical alert is the first element on every page, never shortened. The demonstration shows on the home and notices pages by default (`MA_DEMO_ALERT=home`; `on` = every page, D-1), with the phone text "Critical alerts show here." / "Amaran kritikal di sini." (one 44 px line) |
| SH-S2 Concept banner | Keep | Unchanged text; BM / EN at its right end |
| SH-S3 Utility links (Assistance, Corporate site, EN / BM, Display settings) | Move | Assistance → Help menu, Help tile, footer; Corporate site → Help menu column 3 "More from Malaysia Airports", phone Menu row of the same name, footer column; Display settings → links to `/accessibility#settings` in the Help menu, the phone Menu's Help and the footer; EN / BM stays in the banner row |
| SH-S4 Logo | Keep | |
| SH-S5 Main navigation (6 plain links) | Replace | 4 menus that name every destination, including the hidden Terminal map, Facilities, Lounges, Parking and Transit (2.2) |
| SH-S6 Airport chooser | Keep, change | KLIA one choice; choosing navigates; STOLports closed; with an airport chosen the button opens the Sections sheet off airport pages and reads "Change" on airport pages (2.3) |
| SH-S7 Search | Keep | "Search flights, places and help"; concierge first in the empty state; demo footnote only with flight results (2.8) |
| SH-S8 My journey | Keep | Header icon, bar Journey, Flights menu, footer |
| SH-S9 Concierge button | Remove | Search palette first row, Help menu, footer, `/concierge`; panel trimmed to 4 questions |
| SH-S10 Phone Menu sheet (1,525 px, 28 controls) | Restructure | Level 1: 9 controls with preview lines, including "About this site"; level 2: one screen of 48 px rows under a 52 px header row; Display settings in Help's level 2; the Call row leaves (the contact page's first row is the group line) (2.6) |
| SH-S11 Bottom bar | Keep | Unchanged |
| SH-S12 Breadcrumbs, back links | Move, shorten | Desktop breadcrumb at the top of the footer; one back link on third-level pages only (3.1) |
| SH-S13 Pause on video heroes (8 pages) | Keep where video stays | Video only on the home hero at 48 rem and wider (D-3), so one Pause; the 7 national-page videos and the hub videos become stills or go |
| SH-F1 Logo and tagline | Remove | Header logo; the tagline offers nothing to act on |
| SH-F2 "What this prototype is" card | Remove | Concept banner, footer legal paragraph, "About this prototype" in the About this site column and the phone Menu's "About this site"; "Malaysia Airports website ↗" moves to the end of the footer's Malaysia Airports column |
| SH-F3 Passengers (6 links) | Expand | Flights, At the airport, Travel guides and Help columns name every passenger page (2.7) |
| SH-F4 Company (3 links) | Expand | "Malaysia Airports" column: Company overview and its 8 pages (contact is Help's Contact Malaysia Airports, D-16) |
| SH-F5 Transparency and legal (6) | Shorten | About this site column (and the phone Menu group of the same name): About this prototype, Privacy, Terms, Accessibility statement (new page), Photo and video credits, Offline access; no Design system (D-15) |
| SH-F6 Official contacts | Shorten | Two contacts kept, in 14 px ink; the 12 px note goes ("group line" says it) |
| SH-F7 Legal line | Keep, merge | The concept line and the trademark credit (rule), wording unchanged, as one 12 px `data-legal` paragraph: the footer's only small print |
| SH-F phone layout (1,818 px) | Collapse | Six closed `<details>`, ≤ 700 px (2.7) |

### 4.2 Home

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| SH-H1 Hero: eyebrow | Remove | The h1 says it |
| SH-H1 Hero: flight search with "Search arrivals instead" | Merge | One field finds departures and arrivals |
| SH-H1 Hero: 6 section chips (3 off-screen on phones) | Replace | The Explore grid of 9, all on the first screen (3.2) |
| SH-H1 Hero: credit on the video | Move | End-of-page credit line and `/credits` (D-4) |
| SH-H1 "Departing now" card (desktop) | Remove | It repeated the board below; home screen 2, `/flights`, every board |
| SH-H2a Mode tabs (Departing, Arriving, Transiting, Meeting someone) | Remove | They reordered the same tiles. The journeys live in Travel guides (Departing, Arriving), Transit, and the new Meeting someone page (3.10; Flights menu, hub row, board Arrivals) |
| SH-H2b Operational notice card | Remove | Alert strip (critical), Travel notices (Help menu, phone Menu Help, alert Details, footer), hub status line when in effect |
| SH-H2c "Getting to the airport" and "Terminal guidance" cards | Remove | Transport and Parking tiles; At the airport menu; terminal guidance is the help topic "Terminals and finding your way" and KLIA Transport's "Between the terminals" (canaries on both, CM-T5) |
| SH-H2d "Services at KLIA now: status not available" | Remove | Says nothing; a notice in effect appears on the hub's status line |
| SH-H3 Flight board preview | Shorten | Screen 2: "Departures at KLIA" (or the chosen airport), 5 rows, one Demo line, "All KLIA departures ›" to the board |
| SH-H4 Discover Malaysia (2,737 px) | Shorten | Screen 3: 6 airport tiles + "All 39 airports"; gateways (KLIA T1, T2, Subang) → the tiles and the chooser's main list; statistics → corporate Our airports; maps and coastline note → `/airports` only |
| SH-H5 Journey section | Remove | My journey (bar, header, Flights menu, footer); the legend → About this prototype `#labels`; the sample timeline goes (the real one is on every flight detail and `/journey`) |
| SH-H6 Concierge section | Remove | Search palette first row, Help menu, footer, `/concierge`; the sample answer and its disclaimer go (the panel carries its own) |
| SH-H7 Shop and dine | Remove | Shops and food tile (straight to `/kul/shop-dine`); the filter chips belong to the directory, where they already are |

### 4.3 National pages, `/airports` and utility pages

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| SH-N1 Hero (video, eyebrow, picker, helper sentence, video description, credit) | Shorten | h1, one line "Choose an airport."; the picker is the page itself; the helper sentence goes (choosing navigates); the video description goes with the video; credits → `/credits` |
| SH-N1b `/flights` demo note | Remove | No flights on that page; every board labels itself |
| SH-N2 Ready now | Keep, move up | The page's first block: equal tiles with one value line, on the phone's first screen |
| SH-N3 Coming-soon map panel (1,412 to 1,968 px) | Remove | One plain sentence "Not yet at the other N airports." (coming-soon pages are not destinations, 2.5); the map lives on `/airports` only |
| SH-N4 "Why some airports are coming soon" | Move | About this prototype, "What production would need" |
| SH-N group (7 pages) | Keep URLs, shorten | One-screen pickers, the landing page of each menu item when no airport is chosen (J1); `/transit` is added; `/shop-dine` is skipped by navigation while one airport offers it (2.3) |
| SH-A1 `/airports` header | Keep | Eyebrow removed |
| SH-A2 International airports | Keep | KLIA one tile ("Terminals 1 and 2") |
| SH-A3 Map figure | Keep here only | Phone closed; desktop beside the lists |
| SH-A4 "Start with" | Remove | A copy of the KLIA tile's buttons and of the chooser |
| SH-A5 Filters and legend (1,734 px down) | Move up, shorten | Search under the h1; state and type in one Filter; legend reduced to the badges |
| SH-A6 Domestic airports | Keep | Rows with one badge |
| SH-A7 STOLports | Collapse | At both widths |
| (first draft) By section | Not added | The pickers are the one per-section index (P6, section 10) |
| SH `/airports/not-published` | Keep | Redirect only, as today |
| SH-SR Search header, field, empty state | Keep, add | "‹ Home" goes; empty state = quick links |
| SH-CN Concierge header | Keep | "‹ Home" goes |
| SH-CN Assurance and setup (privacy box) | Collapse | "How answers are put together" (closed) holds the privacy detail; "Answering for" kept |
| SH-CN Ask | Keep | |
| SH-CN "Try asking" (11) | Shorten | 4 + "More questions" (closed) |
| SH-CN Legend | Move | About this prototype `#labels`, linked inside the closed disclosure |
| SH-CN "Speak to Malaysia Airports" | Shorten | One contact row; the note and its sources go (`/help/contact`) |
| SH-CN "Your privacy" | Remove | Said in the panel line and in the closed disclosure; `/privacy` |
| SH-JO Header | Keep | |
| SH-JO Explainer card | Shorten | One sentence |
| SH-JO Search for a flight | Keep | |
| SH-JO Where I parked | Keep | Also from Parking's chip and sheet (it leaves the At the airport menu) |
| SH-JO Saved places (empty) | Shorten | One line while empty |
| SH-JO Note | Keep | One line |
| (moved in) My needs | Add | From `/accessibility` (HC-AC2), `id="my-needs"`; `/accessibility` keeps one line linking here |
| SH-OF Header | Shorten | Lead to one line |
| SH-OF Your connection | Merge | One list "Works without a connection / Needs one" |
| SH-OF Before you lose signal | Keep, shorten | 4 rows; the page gains its first links (footer, phone Menu "About this site") |

### 4.4 Airport chrome and hubs

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| AP-C1 Alert strip | Keep, shorten | As SH-S1 |
| AP-C2 Prototype bar | Keep | As SH-S2, SH-S3 |
| AP-C3 Site header | Restructure | 4 menus; no section repeated between header and local nav |
| AP-C4 Airport band | Merge | Local nav (2.4, no code chip); the clock moves to the hub title line; the terminal switch moves to the pages where terminal matters (board, map, directory), not into the Sections panel |
| AP-C5 Section tabs (9 pills, coming soon dashed) | Replace | Sections panel on every airport page; not-offered sections hidden there and named once, as plain text on the hub |
| AP-C6 Phone Sections panel | Keep, extend | Every airport page, hub and flight detail included; desktop flyout; also opened by the airport button on pages outside the airport; the same list as the hub's grid (`airportNav`) |
| AP-C7 Photo band (6 section pages) | Remove | 140 to 220 px and a credit each; hubs keep one still on desktop |
| AP-C8 Eyebrows ("Getting here", "In the terminal", "Shops and lounges") | Remove | One naming scheme: section names everywhere; group names only as menu column titles |
| AP-C9 "What we have not verified" / "Not in this directory" / "Not listed here" | Move | Inside each page's Sources and dates: "What we have not checked at {airport} ›" → About this prototype `#gaps-{code}` |
| AP-C10 Footer | Restructure | The directory, with every airport section (2.7) |
| AP-C11 Bottom bar | Keep | |
| AP-KH1 Hero (video, eyebrow, h1, clock, terminal switch, "All airports", status line with provenance and "Coming up") | Shorten | h1, place, clock; desktop still image (D-3); status line only when a notice is in effect, no provenance clause; "Coming up" fare → Travel notices and Transport's answer card; terminal switch → the board, map and directory (the pages where it matters); "All airports" → chooser and At the airport menu |
| AP-KH2 Find a flight (toggle, 4 Try chips) | Remove | The Flights tile, the local nav pill, the bar's Flights and Search, and the board's own search |
| AP-KH3 Section tabs | Replace | Hub grid and Sections panel |
| AP-KH4 At a glance (4 tiles) | Merge | Hub grid; its figures appear once, in Good to know (3 rows) |
| AP-KH5 Services now (no live feed, demo queues, status not available) | Remove, move | Queue estimates → flight detail security step (Demo); "status not available" said nothing; notices in effect → status line |
| AP-KH6 Notices for KLIA | Remove | Status line when a notice is in effect today (→ `/notices#notices-kul`); otherwise Travel notices in the Help menu, the phone Menu and the footer, grouped by place |
| AP-KH7 Explore KLIA (4 photo tiles) | Merge | Hub grid |
| AP-KH8 What do you need at KLIA? (4 tasks over the same tiles) | Remove | It reordered the same places; the meeting task gets its own page (3.10) and the hub's Meeting row; transit is in the grid |
| AP-KH9 Departures preview | Shorten | 5 rows, one Demo label; the airport's only preview of its own board |
| AP-KH10 Services you can book (Fast Track ×2) | Move | Facilities row "Fast Track" (booking ↗) and the flight detail step |
| AP-KH11 Key facts | Collapse | "About KLIA" (closed) at the end of the hub |
| AP-KH12 Official contacts (5 cards) | Move | "About KLIA" (KLIA T1 line, live chat, app) and `/help/contact` (all channels); footer group line |
| AP-PN Penang hub: coming-soon Explore tile | Remove | Named once, as plain text on the hub ("Not in this prototype yet: …") |
| AP-PN Penang hub: Services now, tasks, "own number: Not published" | Remove | As KLIA |
| AP-PN Penang hub: other blocks | As KLIA | |
| AP-KK Kota Kinabalu hub | As Penang | Grid built from `offeredSections` (the round-14 missing-tiles bug cannot recur) |
| AP-PG1 Pangkor hero | Shorten | h1, place; no photo |
| AP-PG2 Tabs (8 dashed pills) | Remove | Nothing behind them; no Sections button where nothing is offered |
| AP-PG3 Notices for Pangkor (0) | Remove | Shown only when a notice exists; Travel notices in Help and the footer |
| AP-PG4 Limited information | Keep, shorten | The page's one honest sentence; no links to coming-soon pages |
| AP-PG5 Explore Pangkor (4 coming-soon tiles) | Remove | Led only to placeholders |
| AP-PG6 Empty 112 px section | Remove | A bug |
| AP-PG7 Key facts (unverified fields) | Shorten | "About Pangkor": code and location, tagged |
| AP-PG8 Official contacts | Shorten | "Where to check today": 2 rows |

### 4.5 Airport sections

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| AP-FB1 Airport band | Merge | Local nav |
| AP-FB2 Heading | Keep | Desktop h1 only; "times are airport time" is in the board footer |
| AP-FB3 Departures / Arrivals | Keep | + "Meeting someone? ›" on Arrivals at KUL, PEN, BKI |
| AP-FB4 Search and status chips | Shorten | Search + Filter (chips and terminal inside); Pause as an icon |
| AP-FB5 Demo strip | Keep | Round-14 labelling; the second pill goes |
| AP-FB6 Board header, quiet-night note | Shorten | Date, Updated, Earlier; quiet-night rule unchanged; the terminal choice inside Filter, shown as "T1" in the local nav |
| AP-FB7 Rows | Keep | Round 14 |
| AP-FB8 Board footer | Keep | |
| AP-FD1 Back link / breadcrumb | Keep, add | "‹ Flights" + local nav |
| AP-FD2 Title | Keep | |
| AP-FD3 Your next step | Shorten | One sentence + "See this step"; Fast Track stays a step |
| AP-FD4 Status card | Keep | Aircraft → "Check-in counters and aircraft" (closed) |
| AP-FD5 Actions | Shorten | Save, Follow, More; "My needs" button removed |
| AP-FD6 My needs | Collapse | "Personalise these steps"; also on `/journey` |
| AP-FD7 Steps | Collapse | Next 2 open; step 1 gains the Departing guide link; queue estimates in the security step |
| AP-FD8 Delayed or cancelled | Shorten | One line + link |
| AP-FD9 AirAsia at KLIA | Remove | Step 1 says the same |
| AP-MP1 Band | Merge | Local nav |
| AP-MP2 Title, terminal | Keep | The band's terminal switch goes on this page |
| AP-MP3 Map viewer | Keep | Level select on phones |
| AP-MP4 Key (239 px) | Collapse | "Key" popover |
| AP-MP5 List of places | Keep (phone), change (desktop) | Desktop fixed-height side panel |
| AP-MP6 Search this map | Move | Into the viewer bar |
| AP-MP7 Directions | Collapse | Opens on demand |
| AP-MP8 Published, without a position (13 cards, 4,133 px) | Merge | Closed "Not on the plan (13)" at the end of the list, with each published location; the same places are in Facilities |
| AP-MP9 About this map + legend | Shorten, move | One sentence + official map ↗ inside Sources; legend → `#labels` |
| AP-FA1 Intro | Shorten | h1 + search + side-of-security switch |
| AP-FA2 Photo band | Remove | |
| AP-FA3 Most looked for | Merge | The first 5 rows of the one list |
| AP-FA4 Filter facilities | Replace | Search field and side switch |
| AP-FA5 Facility cards (22) | Merge | The one list of kinds, a row for every category present (Calm rooms, Viewing areas, Other: KLIA Jungle Boardwalk included); Lounge and Hotel → "Lounges and hotel ›" row |
| AP-FA6 Not published yet | Shorten | One row "Toilets: ask at an information counter" |
| AP-FA7 Services Malaysia Airports lists (78) | Keep as the pattern | Rows show terminal and side; intro and source line → Sources |
| AP-FA8 Not in this directory | Move | Sources gap link |
| AP-TR1 Intro (+ desktop chips) | Shorten | h1; chips → "Between the terminals" and "Driving? Parking" rows |
| AP-TR2 Photo band | Remove | |
| AP-TR3 Answer card | Keep | Last line removed |
| AP-TR4 Scam note (+ 2 copies in cards) | Shorten | One line + "Scam alerts ›"; card copies removed |
| AP-TR5 Compare your options | Shorten | Destination select, sort menu, rows with details |
| AP-TR6 Not covered here yet | Shorten, move | "Driving? Parking at KLIA ›"; car rental → About this prototype `#gaps-kul` at KLIA only; Penang keeps its car-rental row (`#transport-pen-car-rental`) |
| AP-TR7 Between the terminals | Keep (the only copy), shorten | One warning line + 2 rows; `#between-the-terminals`; Transit links here |
| AP-TR8 Inside the terminal | Shorten, merge | One row inside Between the terminals |
| AP-TR9 What we have not verified | Move | Sources gap link |
| AP-PK1 Intro and chips | Shorten | Eyebrow removed; one chip, "Where I parked", opens its sheet |
| AP-PK2 Photo band | Remove | |
| AP-PK3 Prices at a glance | Keep as the answer | Phone day switch + rows; desktop table; one "Rates not verified" line |
| AP-PK4 Estimate your stay | Merge | The day switch's fourth option, "Other dates", opens the form in place; "What our sources say" → Sources |
| AP-PK5 Car parks (4 cards, demo space) | Merge | Rows (phone) and columns (desktop); "Space now" with its Demo label |
| AP-PK6 Where I parked | Collapse | Sheet; also on `/journey` |
| AP-PK7 What we have not verified | Move | Sources gap link |
| AP-SD1 Intro | Shorten | h1; chip removed |
| AP-SD2 Photo band | Remove | |
| AP-SD3 At a glance (94 / 120 / 208) | Remove | Kind counts above the wall; one total, 214 |
| AP-SD4 Directory (214 tiles) | Keep, shorten first view | First 24 + "Show all 214" (`hidden="until-found"`); Category beside Kind; Area filter added (D-2) |
| AP-SD5 What the sources tell us (1,123 px) | Move | About this prototype "Source coverage" |
| AP-OU1 Back link | Keep | |
| AP-OU2 Title | Keep | One meta line |
| AP-OU3 Logo plate (239 px) | Shorten | ≈ 120 px |
| AP-OU4 Description | Shorten | 2 lines; tag on the sources line |
| AP-OU5 Actions | Keep | Device note → My journey |
| AP-OU6 Details | Shorten | Where and Hours; "not published" rows removed |
| AP-OU7 Sources (open) | Collapse | Closed |
| AP-OU8 More in category | Keep | One row |
| AP-LO1 Intro | Shorten | h1 + the one access sentence |
| AP-LO2 Photo band | Remove | |
| AP-LO3 At a glance | Remove | Group headings carry the counts |
| AP-LO4 T1 after security (6) | Keep, shorten | Name, location, hours, links |
| AP-LO5 T1 location not confirmed (2) | Shorten | 2 rows |
| AP-LO6 T2 after security (1) | Keep | |
| AP-LO7 Malaysia Airports' list (the duplicate) | Merge, remove | Its 4 entries without an "Also described above" link join the groups by name (KLIA Global Lounge, Travel Club Lounge & Bar, Malaysia Healthcare Concierge & Lounge, Sama-Sama Express at Terminal 2; 3.8); the rest were copies; where the lists disagree on location the row says so |
| AP-LO8 Rest airside or landside? | Move | Transit; one link here |
| AP-LO9 Not listed here | Move | Sources gap link |
| AP-TS1 Intro | Shorten | h1 |
| AP-TS2 Photo band | Remove | |
| AP-TS3 Plan your connection | Keep | Top summary removed |
| AP-TS4 Your plan | Shorten | Verdict, 3 steps, one confirm line; status box removed; "How we estimate it" closed |
| AP-TS5 Changing terminals at KLIA (2,037 px) | Remove | Transport `#between-the-terminals`, linked from the plan when it changes terminals |
| AP-TS6 With a long layover | Shorten | "Lounges and rest ›" + 2 facts |
| AP-TS7 If your first flight is late | Shorten | One card + links |
| AP-TS8 Legend | Remove | `#labels` link in Sources |
| AP-PN Penang map: unplaced list (6,262 px) | Merge | Closed "Not on the plan" |
| AP-PN Penang facilities, transport, parking | As KLIA | |
| AP-PN Penang lounges: explainer (861 px) | Move | Transit (KLIA), one link |
| AP-PN Penang transit: generic blocks (2,247 px) | Shorten | Short page (3.9), `noindex`, out of the sitemap; not offered as a tile (2.5) |
| AP-KK Kota Kinabalu map: second empty state | Replace | The one coming-soon template (3.11) |
| AP-CS1 Band | Merge | Local nav |
| AP-CS2 Coming-soon hero (photo, pill) | Shorten | h1 + "Not in this prototype yet."; no photo |
| AP-CS3 Not here yet | Remove | Repeated the hero |
| AP-CS4 What this page will show | Move | About this prototype, "What production would need" |
| AP-CS5 Ready now for this airport | Remove | Sections and the hub list what is offered |
| AP-CS (page as a whole) | Keep URL | `noindex`, out of the sitemap, not linked by navigation (2.5) |
| AP-CS6 Where this page is ready (3 photo cards) | Shorten | One line "Ready at: …" |
| AP-CS7 Where to check today | Keep | |

### 4.6 Help, travel guides and notices

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| HC-HC1 Help hero | Shorten | h1 "Help"; phone "‹ Home" removed |
| HC-HC2 Call card (2 numbers) | Shorten, move | One contact row after the common questions; the second number → `/help/contact` |
| HC-HC3 Search help | Move | Under the h1, fully on the first screen |
| HC-HC4 Common questions | Keep | After the topics; the delays answer first |
| HC-HC5 Scam alert card | Remove | The Scam alerts tile |
| HC-HC6 Browse by topic (11, from y = 1,632) | Move, shorten | 9 equal tiles at the top ("Baggage" relabelled "Delayed or damaged bags"); About this site, Privacy and Accessibility topics → their pages (308s, FAQ ids kept) |
| HC-HC7 Who handles what | Remove | Each answer opens with who handles it |
| HC-HC8 If it is not resolved | Move | `/help/feedback` |
| HC-HC9 Contact list (identical to `/help/contact`) | Remove | `/help/contact` |
| HC-HC10 Official pages | Move | Each link into its topic |
| HC-HC11 Legend | Remove | `#labels`, linked from Sources |
| HC-T1 Topic hero | Keep | Eyebrow removed; "‹ Help" |
| HC-T2 Who handles what (topic) | Merge | Into each answer |
| HC-T3 Questions and answers | Keep | |
| HC-T4 Related pages | Shorten | One line |
| HC-T5 Legend | Remove | As HC-HC11 |
| HC-T6 Still need help? | Shorten | One exit row, "Still need help? Call Malaysia Airports · All contacts ›", so a topic is never a dead end |
| HC-T7 Other help topics (10) | Replace | Help menu names all 7 topics; footer names them; "‹ Help" |
| HC-C1 Contact hero | Keep | |
| HC-C2 Channels | Keep (the one contact page) | Repeated h2 and "not published" lines removed; corporate office (`#corporate-office`) and feedback site added |
| HC-C3 One question | Remove | It repeated the channels |
| HC-C4 Official pages | Merge | Into the channels |
| HC-C5 Legend | Remove | |
| HC-C6 Still need help? (circular) | Remove | |
| HC-C7 Other help topics | Replace | "‹ Help" and the menu |
| HC-G1 Guides hero (moving photo, Pause, CC0 credit) | Shorten | h1, one line; no motion, no Pause; the CC0 credit goes (none required) |
| HC-G2 Scope chips | Remove | 12 compact tiles are scannable |
| HC-G3 to G5 Guide groups (≈ 480 px cards) | Shorten | Compact equal tiles ≈ 110 px |
| HC-G6 Changing planes at KLIA | Keep | The 12th tile, labelled "Transit at KLIA" (the section's label); not in the Travel guides menu (no cross-references) |
| HC-G7 Your own timeline | Remove | My journey (bar, header, Flights menu, footer) |
| HC-G8 Something gone wrong? | Remove | Help menu and Help tile |
| HC-G9 Legend | Remove | |
| HC-D1 Guide hero | Shorten | No photo on phones; "Checked" → Sources; credit → credit line |
| HC-D2 On this page | Remove | 3 sections need no jump list |
| HC-D3 Before you leave home | Keep | |
| HC-D4 At the airport | Keep, merge | KLIA note detail merged into the steps |
| HC-D5 At specific airports (11 × 394 px) | Merge, move, collapse | 4 notes merged into D4; 2 parking notes → KLIA and Penang Parking; 5 left, closed by airport, natural height |
| HC-D6 Where this guide comes from | Keep | The one Sources list, numbered by step |
| HC-D7 Related guides | Shorten | 3 links; + "For your airport" line |
| HC-D8 Legend | Remove | |
| HC-S1 Security hero | Shorten | As D1 |
| HC-S2 On this page | Remove | |
| HC-S3 Liquids | Keep, shorten | "Applies to: International flights" once |
| HC-S4 Power banks | Keep | |
| HC-S5 At the checkpoint | Keep | |
| HC-S6 Sources | Keep | One list |
| HC-S7 Related guides | Shorten | 3 links |
| HC-S8 Legend | Remove | |
| HC-NO1 Notices hero | Keep, shorten | |
| HC-NO2 Notice status counts | Remove | The list itself |
| HC-NO3 Demo critical alert | Shorten, move | After the list, 2 lines, Demo label (round 14) |
| HC-NO4 Filters | Remove until > 10 notices | Shown automatically above 10 |
| HC-NO5 Notices list | Keep, move up | Grouped by place with ids; "Flight information is simulated" removed (every board labels itself); ended ones under "Past notices" |
| HC-NO6 Legend | Remove | |

### 4.7 Corporate

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| HC corporate sub-navigation (scrolls away) | Keep, sticky | Corporate local nav with Sections (3.24); the header scrolls away on corporate pages, as on airport pages |
| HC "An independent concept…" card (24 pages) | Remove | Concept banner and footer legal paragraph; "Malaysia Airports website ↗" in the corporate Sections panel, the phone Menu and the footer's Malaysia Airports column |
| HC "Malaysia Airports corporate" eyebrow | Remove | The local nav says it |
| HC-CO1 Overview hero (video) | Shorten | h1, one line; desktop still |
| HC-CO2 In numbers (4 cards) | Shorten | One row, one tag, one date; full figures on Our airports |
| HC-CO3 Vision and brand promise | Remove | About (its only home) |
| HC-CO4 Who leads | Remove | Leadership tile |
| HC-CO5 Explore the company (from y = 3,422) | Move up | Second block, 3 × 3 equal tiles |
| HC-CO6 Latest news | Shorten | 3 rows |
| HC-CO7 Travelling? | Remove | The logo and the global nav |
| HC-CO8 Disclaimer card | Remove | |
| HC-AB1 About hero | Shorten | |
| HC-AB2 Jump chips | Shorten | 5 chips, scrolling with the page (only the local nav sticks) |
| HC-AB3 History | Collapse | Latest 4 open, the rest closed, at both widths; "Before 1992" box → sources |
| HC-AB4 What the company does | Keep, shorten | |
| HC-AB5 Ownership | Shorten, collapse | 3 rows + "Privatisation details" |
| HC-AB6 Leadership | Remove | One link to Leadership |
| HC-AB7 Vision and brand | Keep | |
| HC-AB8 to AB10 Group companies, agreements, recognition | Collapse | Closed at both widths (today desktop opens them all) |
| HC-AB11 Disclaimer card | Remove | |
| HC-BU1 Business hero | Shorten | |
| HC-BU2 Fake vendor warning | Keep, shorten | 2 lines |
| HC-BU3 7 business areas | Shorten | Equal tiles; 7 "Dedicated channel: Not published" rows and 2 "Nothing further" removed |
| HC-BU4 Start a conversation | Shorten | One line + Contact |
| HC-BU5 Disclaimer card | Remove | |
| HC-CA1 Careers hero | Keep | |
| HC-CA2 Careers portal | Keep | |
| HC-CA3 Leadership | Remove | Leadership page |
| HC-CA4 Graduate programmes (not published) | Remove | "Programmes are listed on the portal" in CA2 (canary, CM-T5) |
| HC-CA5 Apply safely | Shorten | One line in CA2 |
| HC-CA6 Disclaimer card | Remove | |
| HC-CC1 Corporate contact hero | Move | `/corporate/contact` → 308 `/help/contact#corporate-office` |
| HC-CC2 Channels (6) | Remove duplicates | `/help/contact` holds every channel |
| HC-CC3 Corporate office | Move | `/help/contact#corporate-office` |
| HC-CC4 Other enquiries | Move, shorten | Investors line → `/help/contact#corporate-office`; media "not published" box and help card removed |
| HC-CC5 Disclaimer card | Remove | |
| HC-GO1 Governance hero | Keep | |
| HC-GO2 6 cards | Shorten | Whistleblowing and Anti-bribery kept; Ownership and Agreements as links; Privacy → `/privacy` and footer; Scams → help topic |
| HC-GO3 Annual reports (38 links) | Collapse | 2023 open, earlier years closed |
| HC-GO4 Company registration number | Move | About's sources |
| HC-GO5 Disclaimer card | Remove | |
| HC-LE1 Leadership hero and chips | Keep | Chips → tabs |
| HC-LE2 Board | Keep | Source note → one line at the end |
| HC-LE3 Committees (1,779 px) | Collapse | |
| HC-LE4 Management | Keep | Tab |
| HC-LE5 Disclaimer card | Remove | |
| HC-NW1 Our airports hero | Shorten | |
| HC-NW2 How the network is organised | Shorten | Stat cards → one sentence; list and note kept |
| HC-NW3 How busy | Keep (only home) | One row of all 4 figures (104.4 million, 63.3 million at KLIA, 153.3 million across the group, Istanbul over 48 million) |
| HC-NW4 Building the network | Keep, flatten | |
| HC-NW5 Disclaimer card | Remove | |
| HC-ME1 Media centre hero | Shorten | |
| HC-ME2 Traffic statistics (2,354 px first) | Move, collapse | After the news; latest 3 + "All 14 periods" |
| HC-ME3 News (14 × 474 px) | Shorten | Compact rows at natural height; summaries, labels, sources on the article |
| HC-ME4 Disclaimer card | Remove | |
| HC-AR1 Article header and body | Keep | |
| HC-AR2 Airports in this story | Keep | Second back link removed |
| HC-AR3 Sources (open) | Collapse | |
| HC-AR4 More news | Shorten | 3 links |
| HC-AR5 Disclaimer card | Remove | |
| HC-SU1 Sustainability hero | Keep | |
| HC-SU2 Targets | Keep, shorten | |
| HC-SU3 Accreditation | Keep | "Not published" box removed |
| HC-SU4 News (3 cards) | Replace | "Sustainability news (3) ›" |
| HC-SU5 Disclaimer card | Remove | |

### 4.8 About, accessibility, credits, privacy, terms, design system

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| HC-AP1 Hero | Keep | |
| HC-AP2 Jump chips | Shorten | "On this page", scrolling with the page |
| HC-AP3 What this is | Keep | |
| HC-AP4 Real and demonstration data | Keep | |
| HC-AP5 How facts were sourced | Keep | + "What the labels mean" `#labels` (the one legend) and Source coverage |
| HC-AP6 What we have not verified (4,913 px) | Collapse | 6 airports closed, `#gaps-{code}`; every Sources disclosure links to its airport |
| HC-AP7 What production would need | Keep, collapse | Gains the coming-soon roadmap (AP-CS4) and the privacy production intentions (HC-PR7) |
| HC-AP8 Accessibility and performance targets | Move | `/accessibility/statement` |
| HC-AP9 Known limitations | Shorten | Bullets |
| HC-AC1 Hero and chips | Keep | 4 chips, scrolling with the page |
| HC-AC2 Ask for assistance (4 contact cards, My needs) | Keep, shorten, move | Steps kept; one "Contact ›"; My needs → `/journey#my-needs` and flight detail, with one line "Tell us your needs: My journey › My needs" left here (canary, CM-T5) |
| HC-AC3 Hidden disabilities | Shorten | One row to the guide; the step-by-step content and the Butterfly Effect live in the guide only |
| HC-AC4 Accessible facilities | Keep, shorten | Calm Rooms and sensory walls: one row "Calm rooms (2) ›" to Facilities, whose Calm rooms row holds both places |
| HC-AC5 Not published yet (paragraph copied from About this prototype) | Remove | About this prototype `#gaps-kul`; the search and concierge links to `#not-published` are re-pointed there (2.10) |
| HC-AC6 Settings for this site | Keep, relabel | "Display settings" (`#settings`), the display panel's home; linked from the Help menu, the phone Menu and the footer |
| HC-AC7 Accessibility statement (2,440 px) | Move | `/accessibility/statement` (new route) |
| HC-AC8 Legend | Remove | |
| HC credits page (34,573 px) | Keep, collapse | Groups closed with counts and per-asset anchors, plus page groups; footer link, phone Menu "About this site" and per-page credits lines |
| HC-PR1 Privacy hero | Keep | |
| HC-PR2 In short | Shorten | 4 bullets |
| HC-PR3 Storage keys | Collapse | |
| HC-PR4 What the concierge sends | Shorten | 3 lines |
| HC-PR5 What we measure | Keep toggle, shorten | |
| HC-PR6 Clear your data | Keep | |
| HC-PR7 Production handling | Move, collapse | About this prototype; Malaysia Airports' notice link stays |
| HC terms | Keep | Card frame removed |
| HC design system (56,886 px, footer of 153 pages) | Move | Out of the footer; one link from About this prototype; `noindex` kept (D-15) |
| Help topic "About this site" | Move | About this prototype; `/help/about-this-site` 308 |
| Help topic "Privacy and your data" | Move | `/privacy`; `/help/privacy` 308 |
| Help topic "Assistance and accessibility" (2 questions) | Move | `/accessibility`; `/help/accessibility` 308 |

### 4.9 Cross-cutting duplicates (the audits' "same thing in many places" tables)

| Repeated thing | Its one home | Everywhere else |
|---|---|---|
| About this prototype (5 links on the home, 82 content links) | `/about-this-prototype` | Concept banner, one footer link, the phone Menu's "About this site", the board's Demo label; deep links inside Sources |
| Concept disclaimer (banner, footer card, footer line, 24 corporate cards) | Concept banner + footer legal paragraph | Nothing else |
| Contact channels (6 pages; a note in 45 pages' HTML) | `/help/contact` | One "Contact ›" link; footer's 2 contacts; the help centre's and each help topic's one contact row; About {airport} on hubs |
| Label legend (≈ 26 pages) | About this prototype `#labels` | "What the labels mean ›" inside each Sources disclosure |
| `/transport` 3 times on the desktop home's first screen | Transport tile | |
| Two searches on one screen | Header Search ("Search flights, places and help") + one flight field per hero ("Flight number, city or airline") | `/journey` keeps its flight search |
| Concierge in 4 forms (3, 6 or 11 questions) | Panel (4 questions) + `/concierge` (4 + More) | Search first row, Help menu, footer |
| Airport choice in 7 places | Airport button / chooser | Home airports screen, `/airports`, pickers |
| Flights board reachable 7 ways from the phone hub | Hub Flights tile + local nav pill (desktop) + bar Flights (phone) | Persistent navigation is not compared with `<main>` (BU-6e) |
| Malaysia map on 9 pages | `/airports` | |
| Terminal-change warning and cards (Transport, Transit) | Transport `#between-the-terminals` | Transit links when the plan changes terminals; one Good to know row |
| Lounge, hotel and rest cards (Lounges ×2, Facilities, Transit, Map) | Lounges | Facilities: one link row; Transit: one link; Map: list rows |
| Prayer rooms, ATMs, baby care, smoking (Facilities ×2, Map ×2) | Facilities list | Map list of places |
| Taxi scam warning (×3 on Transport) | Transport, one line | Help topic Scam alerts |
| Car-park rates and "Rates not verified" (×3 per car park) | Parking answer, once | Hub Good to know quotes one estimate |
| Queue estimates and "Status not available" (hub, flight detail, transit) | Flight detail security step (Demo) | |
| Fast Track (hub ×2, flight detail ×2) | Facilities row + flight detail step | |
| KLIA Ekspres RM 65 from 1 January 2027 (×4) | Transport answer card + Travel notices | Hub Good to know quotes the fare with its date |
| Shop counts (214 and 208) | 214, the directory's count | Not on the hub (no promotion row) |
| Sections offered in 3 orders (home, hub, menus) | `SECTION_DISPLAY_ORDER` (2.5) | Every surface |
| Two pages called "Baggage"; Transit under 4 names; help topic "Flights and disruption" also called "Delays and cancellations" | One label per destination (P11, D-18) | Menu cross-references removed |
| Scam warnings (5 places) | Help topic Scam alerts | Transport line; supplier warning on Business; one careers line |
| Privacy (4 places) | `/privacy` | Footer; concierge panel line; governance link |
| Traffic figures (4 places) | Our airports | Overview one row; Media centre statistics |
| Vision and brand promise | Corporate About | |
| The two leaders (3 places) | Leadership | |
| News (6 places) | Media centre | 3 rows on the overview; one link on Sustainability |
| Display settings (4 places) | Display panel + `/accessibility#settings` | Links in the Help menu, the phone Menu and the footer, which open the panel in place |

---
## 5. Honesty labels: what stays, in its quietest form, and where provenance moves

Fewer repeats must never read as less honesty. Round 14's must-keeps hold (round-14 spec 1.2): the
concept banner and every honesty label; demonstration data labelled on every view that shows it,
including every scrolled view of the board; provenance tags stay; honesty labels do not shrink below
`type-caption` 12 px weight 600.

**HO-1 Concept banner and trademark credit.** Exact text and link unchanged, on every page (the 404s
and `global-not-found` included); the trademark credit in every footer's one legal paragraph. They are
the only site-wide disclaimers; the footer card, the 24 corporate cards and in-content "This prototype
cannot…" sentences go (except the one careers line, where an action would otherwise look real).

**HO-2 Demo: one label per simulated surface, every surface.**

| Simulated surface | Its one Demo label |
|---|---|
| Alert strip demonstration (home and notices pages by default) | [Demo] in the strip, with the short phone text "Critical alerts show here." or the full example text |
| Notices page demonstration panel | [Demo] on the panel |
| Every flight board, every scrolled view | Round-14 sticky demo line (content-integrity-01); the second header pill goes |
| Home and hub departures previews | One line "Demo · Simulated, not live. About ›" above the rows |
| Flight-field results (home hero, `/flights`) | One Demo line above the results |
| Search palette and `/search` flight results | One Demo tag on the flight results group (round 14's `DemoTag`, `command-palette.tsx:117`), plus the footnote when flights are listed |
| Concierge answers about flights and queues | Their demonstration banner (`DemoDataBanner`, `concierge-answer.tsx:172`), in the panel and on `/concierge` |
| Flight status card | [Demo] in the card's strip |
| Queue estimates (flight detail security step) | [Demo] beside the estimates |
| Parking "Space now" | In the row disclosure (phone) and in the column header (desktop) |
| Saved flight on `/journey` | [Demo] on the card |

**HO-3 Provenance tags stay on facts.** Official, Estimated and Suggestion tags stay inline on every
fact and step **on the page where the fact lives**, at most one per row (C's D-1, "Official untagged",
is rejected; D-14). A fact shown away from its page carries its own tag in the same form: the hub's Good
to know rows, the meeting page's rows, the company overview's figure row. Tiles state no facts and
carry no tags. Counts of what the site lists ("214 shops and restaurants", "7 levels", "4 car parks")
describe the site, not the world, and carry no tag. Rules for figures away from their page:

1. A figure comes only from the content module of the page it links to (no new copy, no number of its
   own); `hubFacts(airport)` and `meetingRows(airport)` (stream B) and `pickerValues(section)` compute
   them, and unit tests prove each resolves to a content record with its provenance.
2. A simulated value carries Demo in both the server state and the client state.
3. A date that changes a fact's meaning stays beside it ("RM 55, RM 65 from 1 Jan 2027").

**HO-4 Sources and dates: one disclosure per page.** It replaces the per-card "N sources" toggles
(211 in the help and corporate area alone, up to 14 per airport page), the "As of" lines (≈ 60 on
corporate pages), the "Official unless marked otherwise" lines and the gap blocks.

```
Sources and dates (12)                                      +   closed, at the end of <main>
  -- opened --------------------------------------------------
  What the labels mean ›                    → /about-this-prototype#labels
  What we have not checked at KLIA ›        → /about-this-prototype#gaps-kul   (airport pages;
                                               #gaps where the airport has no entry)
  Getting to the city                       grouped by the page's own h2s
    1. KLIA Ekspres fares · ERL · read 5 Dec 2026 ↗
  Between the terminals
    …
```

Each source names the item it supports; no fact loses its source (one tap away instead of zero).

**HO-5 Definitions and gaps have one home.** About this prototype `#labels` is the only label legend;
`#gaps-{code}` holds the "What we have not checked" of each airport that has an entry (6 today), and
`#gaps` closes with the rule for every other airport. About 26 legends and 9 or more gap blocks go
from the pages.

**HO-6 Alert strip.** `MA_DEMO_ALERT`: **unset or `home`** = the demonstration on the home pages and
the notices pages only (default, D-1); `on` = every page (round 14's behaviour); `off` = none. A real
critical alert shows on every page in every setting and is never clamped (round-14 A-1 to A-8 stay).
For the demonstration only: below 48 rem it renders its `stripTextShort`, "Critical alerts show
here." / "Amaran kritikal di sini." (drafts for the native editor), which says what the strip is for
instead of saying three times that it is not real; at 48 rem and wider, and on the notices panel, its
full text; the severity word "Alert" is not shown. The field exists only on `DEMO_ALERTS`. LG-T5
measures one line at 390 in both languages; if either text overflows at 100 % text, the fallback is
"Example only." / "Contoh sahaja.", recorded in S0's fix log.

**HO-7 "Not published".** Stays where it tells the passenger who to ask or where to look ("Toilets: ask
at an information counter"), once per kind; goes where nothing can be done (≈ 33 in the help and
corporate area, 90+ on airport pages). Every gap stays listed on About this prototype.

**HO-8 Credits.** Every CC BY and CC BY-SA photograph or video **rendered on a page** keeps a visible
credit on that page: one end-of-page line built by `<PageCredits ids>` (S0) that names every such
asset, "Photographs: {author} (CC BY-SA 4.0), {author} (CC BY 2.0) · Credits ›", or, with more than
2 assets (the home's hero and 6 airport tiles, the `/airports` tiles, Leadership's portraits, hub
stills, any lounge or outlet plate that is a photograph), "Photo credits for this page ›" linking to
the page's closed group on `/credits` (`#for-{page}`). Each asset also has its own anchor on `/credits`
(`creditAnchor(imageId)`, S0). The manifests `src/content/images.ts` and `videos.ts` are S0's (7.2).
Public-domain and CC0 media need none (D-4).

---

## 6. What stays from round 14, and what this round changes

| Round-14 decision | Stays? | Round 15 |
|---|---|---|
| Typography (spec 2): SF on Apple devices, Inter elsewhere, 600 headings, 17 px body, 12 px floor, ≤ 8 sizes | Yes | No new sizes. Menu first column `type-display-sm`; other menu rows `type-body-sm`; phone Menu titles `type-display-md`; tile names `type-body-sm` (phone) / `type-title-sm` (desktop); hub headlines `type-display-md` on phones and `type-display-lg` on desktop |
| Ornaments removed (spec 2.6) | Yes | Gold only on the unchosen airport button and primary actions; current states use the 2 px ink underline |
| Alert strip (spec 3) | Yes, for real alerts; the demonstration is narrowed | **RT-1** A real critical alert on every page, unchanged. The demonstration on the home and notices pages by default (`MA_DEMO_ALERT=home`; `on` restores every page) with the short phone text "Critical alerts show here." (one 44 px line). Round-14 alert tests that assert the demonstration on every page run with `MA_DEMO_ALERT=on` or are rewritten to the default (SU-T2). A-T6's "at most two lines at 390" becomes "one line at 390 at 100 % text" for the demonstration |
| Proportion (spec 4) | Yes, refined | **RT-2** Equal sizes apply to grids of two or more columns (section grids, airport tiles, help topics, guide tiles, corporate sections, lounge tiles, the directory). One-column lists are rows of natural height: this fixes the 394 px guide notes and 474 px news cards. P-T1's grid list is updated to the new grids; removed grids leave it |
| Flights board (spec 5) | Yes | **RT-3** Status chips and terminal inside one Filter; Pause as an icon; the second Demo pill goes; "Meeting someone? ›" on Arrivals at 3 airports; F-T13 re-measured under the 48 px local nav |
| Shops directory (spec 6) | Yes, first view changed | **RT-4** First 24 tiles + "Show all 214" with the rest in a static `hidden="until-found"` group (reverses D-14; owner D-2); Category beside Kind; Area filter added. S-T1 applies to every tile once revealed; S-T7 measures INP with all of T1's tiles revealed |
| Motion (spec 7): `motion@14.14.0`, Reveal below the fold, board and directory motion, nothing above the fold hidden, both reduced-motion settings static | Yes | **RT-5** Menus, the Sections panel and the phone Menu levels use CSS transitions only (opacity and transform: 240 ms in, 160 ms out; level 2 slides on x), instant under either reduced-motion setting; the rules live in `globals.css` (S0.3). No marquee, no new infinite animation. The header's scroll-away uses transform only |
| Logos and credits (spec 8) | Yes | Credits page groups closed with counts, per-asset anchors and page groups; every CC BY / BY-SA asset on a page credited at its end; hero credits leave the photographs (D-4) |
| Round-11 video heroes | Changed | **RT-6** Video only on the home hero at 48 rem and wider (D-3); hubs show the poster still; national, guide and corporate pages show none. 7 Pause controls go |
| Round-10 coming-soon pattern (design-system 16) | Changed | **RT-7** Not-offered sections are never tiles, tabs, menu items or links from navigation; one short page per URL (3.11), `noindex` and out of the sitemap; design-system.md section 16 is rewritten in integration |

---
## 7. Build plan: streams with disjoint files, riskiest first

### 7.1 Order

```
S0 foundation (one engineer, lands first)
   ├── Stream A  shell, home, utility pages          ┐
   ├── Stream B  airports, pickers, /airports         ├ in parallel, branches from S0's commit
   └── Stream C  help, guides, notices, corporate,    ┘
                 about, legal
I  integration (merge S0 → B → A → C, clean-up, full acceptance)
```

B merges before A because A4 imports B1's Sections sheet and A6 imports B1's departures preview.
Inside each stream, the riskiest step comes first: the one that touches every page of the stream, the
most tests, or keyboard and layout-shift behaviour.

### 7.2 Ownership (whole files; the lists are disjoint)

**Rule:** after S0 lands, Stream A owns every path not listed under S0, B or C. A stream never edits
another's file. When a change in one stream breaks a test in a file another stream owns, it writes the
replacement test in its own new spec, lists the old test (file and line) in its fix log as an expected
failure, and the owner (or I2) rewrites or removes the old test. Before S0 lands, S0 may edit any file
(it writes the `data-scroll-chrome` states into `scroll-chrome.tsx`, for example); after, the lists
below apply.

| Stream | Owns |
|---|---|
| **S0** | `scripts/qa/round15-budgets.mjs` (new); `src/lib/nav/**` (new: `site-tree.ts`, `faq-href.ts`, `has-meeting-page.ts`, their tests); `src/components/shell/sections.ts`, `sections.server.ts`, `sections.test.ts`, `section-agreement.test.ts`; `src/app/globals.css` (tokens, the cross-stream rules of 7.3 and three `@import` lines, then frozen until I); `src/lib/i18n/en.ts`, `ms.ts` (nav, menu, footer, local nav, renamed labels and shared-part keys only); `next.config.ts`; `src/lib/seo/**`; `src/app/sitemap.ts`; `src/content/types.ts`, `notices.ts`, and the shared registries `src/content/values.ts`, `index.ts`, `airports.ts`, `images.ts`, `videos.ts` (frozen after S0; a change goes through the lead as for the site tree); `src/components/alerts/**` (including the demonstration panel's text); `src/components/ui/**` and `src/components/common/**` (new shared parts only, then frozen until I); `e2e/support/round15.ts`, `e2e/fixtures/round14-urls.txt`, `e2e/fixtures/round14-facts.json`, `e2e/round15-completeness.spec.ts`, `e2e/round15-budgets.spec.ts` (all new) |
| **A** | `src/components/shell/**` except S0's four files (header, menus, Menu sheet, footer, chooser, `scroll-chrome.tsx` once S0 lands, panels, mobile bar); `src/components/home/**`; `src/components/search/**`; `src/lib/search/**`; `src/components/concierge/**`; `src/lib/concierge/**`; `src/components/platform/**`; `src/components/flights/my-journey.tsx`; `src/app/[lang]/layout.tsx`, `page.tsx`, `search/**`, `concierge/**`, `journey/**`, `offline/**`, `[...rest]/**`, `not-found.tsx`; `src/app/global-not-found.tsx`; `src/proxy.ts`; `src/app/styles/r15-a.css` (new); `src/lib/motion/**`; `src/lib/i18n/features/{shell,home}.ts` (new), `concierge.ts`, `platform.ts`, `hero-motion.ts`; e2e `shell`, `smoke`, `platform`, `handoffs`, `round14-alert`, `round14-type`, `round14-motion`, `round14-proportion`, `round14-logos`, `motion-round11`, `logo-round11`, `speed-round5`, `concierge`, `ask-round4`, `ask-round6`, `ask-round13`, `verify-round7`, `polish-round10`, and new `round15-shell`, `round15-home` |
| **B** | `src/app/[lang]/[airport]/**` (including the new `meeting/`); `src/app/[lang]/{flights,map,facilities,transport,parking,shop-dine,lounges,transit,airports}/**` (`transit/` is new); `src/components/airport/**` except the notices files listed under C; `src/components/{commerce,map,facilities,parking,transport,coming-soon,art}/**`; `src/components/flights/**` except `my-journey.tsx`; `src/components/guides/transit-*.ts(x)`; `src/lib/{journey,flights,map,providers}/**`; `src/lib/parking.ts`, `src/lib/transport.ts`, `src/lib/needs.ts` (A reads `buildJourney` in `my-journey.tsx` and `home/saved-flight-card.tsx` and the needs API in My journey; B keeps those APIs stable); `src/content/airports/**`, `places/**`, `floorplans/**`; `src/app/styles/r15-b.css` (new); `src/lib/i18n/features/airport.ts` (new), `flights.ts`, `commerce.ts`, `map.ts`, `transport.ts`, `coming-soon.ts`; e2e `round14-board`, `round14-directory`, `flights`, `flight-round5`, `commerce`, `map`, `floor-plan-round11`, `map-round11`, `transport`, `services-redesign2`, `polish-round5`, `polish2-round10`, `pages-round11`, `verify-round6`, `trust`, `access-round6`, `layout-round4`, `screens-round13`, and new `round15-airport`, `round15-sections` |
| **C** | `src/app/[lang]/{help,guides,notices,corporate,about-this-prototype,accessibility,credits,privacy,terms,design-system}/**` (including the new `accessibility/statement/`; C deletes `corporate/contact/page.tsx` once S0's redirect is in); `src/components/{help,corporate,design-system}/**`; `src/components/guides/**` except `transit-*`; `src/components/airport/notice-list.tsx`, `notice-utils.ts`, `notices-browser.tsx`, `notices-status.tsx`, `notice-views.server.ts` and its test; `src/content/{faqs,guides,corporate,leadership,source-notes}.ts`; `src/app/styles/r15-c.css` (new); `src/lib/i18n/features/help.ts` (new), `guides.ts`, `corporate.ts`, `credits.ts`; e2e `guides`, `corporate`, and new `round15-content` |
| **I** | Merges, deletions of dead files and keys, `docs/design/design-system.md`, `docs/design/direction.md`, `docs/qa/fixes/round15.md`, `docs/design/redesign-preview/round15-*.jpg` |

After the lists are applied, each step in 7.4 touches only its own stream's files; S0.2 checks this
against the step list and records the result in its fix log.

### 7.3 Shared things and how conflicts are avoided

- **The site tree is the contract.** S0 writes `src/lib/nav/site-tree.ts`: every destination with its
  one label (EN and MS), its home menu and column, its footer column, its route builder (network, per
  airport, and the one-airport shortcut), its availability rule (from `offeredSections` and
  `hasMeetingPage`), `SECTION_DISPLAY_ORDER`, and `airportNav(airport)` (the list the hub grid and the
  Sections panel both draw). Menus, the phone Menu, the footer, the Sections panel, the hub grids, the
  pickers and the completeness test read it. After S0 it is frozen; a change goes through the lead as a
  small commit on S0 merged into all three branches.
- **CSS.** There is one main stylesheet, `src/app/globals.css`. S0 writes into it everything more than
  one stream relies on, then freezes it: the tokens (`--local-nav-h` 3rem phone and 3.25rem desktop,
  `--header-h` 3.5rem / 3.75rem, `--sticky-stack` per page type, `--menu-panel-*`, `--tile-*` for the
  3 × 3 grid at 88 px and the one-row desktop grid); the `answer-row` and `sources-disclosure`
  utilities; the `@media (scripting: none)` rule that shows `[data-reveal-group]` (J4); a radio
  `:has()` switch utility (`.switch-group`) that shows the chosen option's rows (Parking's day switch,
  Facilities' side switch); the menu, panel and sheet enter and exit states with their overrides for
  both reduced-motion sources (`prefers-reduced-motion` and the site setting's attribute on `<html>`);
  the `data-scroll-chrome` transforms for the header on airport and corporate pages; and
  `scroll-padding-top` per `data-page-type`. It then adds three `@import` lines for stream layers,
  `src/app/styles/r15-a.css`, `r15-b.css` and `r15-c.css` (landed empty; S0 checks that Tailwind 4
  compiles them in place), which each stream owns for its own rules.
- **Shared parts** (S0, in `src/components/common/`): `SourcesDisclosure`, `TileGrid` / `Tile`,
  `AnswerRow` (fact, tag, link), `PageCredits` and `creditAnchor(imageId)`. Streams use them and do not
  edit them.
- **Attributes the tests read** (S0 defines, streams apply): `data-answer` (the answer block of a
  section page), `data-tag` (any provenance or Demo tag, the Demo lines included), `data-legal` (the
  footer's legal paragraph), `data-block` (block names for the budget script), `data-page-type`,
  `data-local-nav`, `data-sections-panel`, `data-site-menu="{id}"`, `data-footer-directory`,
  `data-reveal-group`, `data-sources` (the one Sources and dates disclosure), and `data-scroll-chrome` states (`top`, `hidden`, `revealed`), which **S0.3
  implements** in `scroll-chrome.tsx` (airport and corporate mode) so that B1's LN-T3 can pass on B's
  branch; A1 owns the file afterwards.
- **Dictionaries.** Main dictionaries are S0's (shared nav keys, renamed labels, Malay soft hyphens)
  and I's (deletions). Each stream adds its strings to its own feature dictionaries (7.2). TypeScript
  keeps EN and MS keys equal; Malay copy stays marked as a draft for a native editor.
- **Public props.** B exports `SectionsSheet` (props: `airport`, `terminal`, `currentPath`) for A4,
  the 5-row `DeparturesPreview` (written in B1, in `src/components/flights/`) for A6, and `hubFacts`,
  `meetingRows`, `pickerValues` with their types. If an export must change, its owner lists the call
  sites in its fix log.
- **Cross-stream dependencies, and what passes when.** Until I1, A4 opens the chooser where it will
  open B's `SectionsSheet`, and A6 renders a stub where B's preview goes. A3's footer reads its links
  from the site tree, so its links to `/accessibility/statement`, `/transit` and the meeting pages
  answer 404 on A's branch. CM-T1 and SU-T6 depend on routes from all three streams and are **expected
  to pass from I1**; each stream lists them in its fix log as expected failures. I1's checklist: A4
  wired to `SectionsSheet`; A6 wired to `DeparturesPreview`; footer and menu targets all 200; the
  meeting predicate and `meetingRows` agree; CM-T1, SU-T6 and CM-T7 green.
- **Fix logs.** `docs/qa/fixes/round15-s0.md`, `round15-a.md`, `round15-b.md`, `round15-c.md`; I folds
  them into `round15.md`. Each lists measurements, decisions taken under "should", expected failures in
  other streams' specs, and the test mapping (old assertion → new assertion).
- **Never commit** `.next*` folders, `test-results`, `tsconfig.json` or `next-env.d.ts` changes (the
  dev server rewrites the last two). Do not start or stop servers you did not start.

### 7.4 Steps

**S0, foundation**

| Step | Work | Lands before |
|---|---|---|
| S0.1 | Port `measure.js` (audit 1) into `scripts/qa/round15-budgets.mjs` (heights, choices, groups, small print, chrome, tags, repetition, h2 count, at 390 and 1440, EN and MS, nothing chosen and KLIA chosen); run it on a clean build of HEAD `93494fd` in its own dist folder; record the baseline (every guide's height included) in `round15-s0.md`. Write `e2e/fixtures/round14-urls.txt` from that build's **route list, not the sitemap**: every prerendered path in `.next/prerender-manifest.json` and `app-path-routes-manifest.json`, every coming-soon URL (39 airports × 8 sections, less the offered ones, both locales), `SITEMAP_EXCLUDED`, one flight-detail URL per board airport, every JSON and plan route, every `SHORTCUTS` and `AIRPORT_SHORTCUTS` source and every legacy redirect source, both locales. Write `e2e/fixtures/round14-facts.json` for CM-T8: every record id and name in each airport's facilities, outlets, transport, car parks, lounge, hotel and rest facilities and notices, and every corporate fact id | everything |
| S0.2 | `site-tree.ts` (labels, menus, footer, `SECTION_DISPLAY_ORDER`, `airportNav`, the one-airport shortcut), `offeredSections` (2.5), `hasMeetingPage`, `faqHref`; `sameSectionPath` rewritten to D-7 using `offeredSections`; `SECTION_HUBS.transit = '/transit'` and `HUB_SECTIONS` gaining it; `PRIMARY_NAV`, `primaryNavHref` and `isPrimaryNavActive` marked deprecated (I2 deletes them once A1 no longer imports them); unit tests for LN-T5, the three NV-T6 cases and the display order; CM-T1 as a unit test (expected to pass from I1) | A, B, C |
| S0.3 | Tokens, the CSS rules and stream layers of 7.3, shared parts (`PageCredits`, `creditAnchor` included), test attributes, and the `data-scroll-chrome` states in `scroll-chrome.tsx` (airport and corporate mode, transform only, documented in the fix log) | A1, B1 |
| S0.4 | The 4 redirects, re-pointed legacy and shortcut destinations, the sitemap registry in `site-routes.ts` (explicit exclusion of the 4 redirect sources; airport sections from `offeredSections`; pickers offered at one airport left out and `noindex`; `/accessibility/statement`, `/transit` and the meeting pages from the site tree), redirect unit tests | C1 |
| S0.5 | `stripTextShort` on the demonstration, `MA_DEMO_ALERT` default `home` (values `home`, `on`, `off`), the severity word hidden for the demonstration, the notices panel's two-line text, unit tests (HO-T7) | A1 |
| S0.6 | Main-dictionary keys for menus, footer, local navs, Sections, shared parts and the renamed labels of D-18 (EN and MS, Malay soft hyphens in tile words) | A, B, C |

**Stream A, shell and network pages** (riskiest first)

| Step | Work |
|---|---|
| A1 | Header with the 4 disclosure menus rendered from the site tree; panels server-rendered and hidden; one small client component for open/close and the airport swap under the network rule; BM / EN in the banner row; utility links and concierge icon removed; language-specific breakpoints; `ScrollChrome` wiring for airport and corporate pages (the states are S0's). Tests NV-T1 to NV-T4, NV-T10, AX-T3 to AX-T5, CLS-T2 |
| A2 | Phone Menu sheet, two levels (2.6), including "About this site" |
| A3 | Footer directory (two renderings, the `data-legal` paragraph), breadcrumb at its top, the end-of-page credits slot (`PageCredits`) |
| A4 | Chooser (KLIA one choice, choosing navigates); airport button: "Change" on airport pages, B's `SectionsSheet` off airport pages when an airport is chosen (after B1 merges; until then the chooser) |
| A5 | Search palette (its last row "Open the search page") and concierge panel (2.8); the three `#not-published` links re-pointed to `/about-this-prototype#gaps-kul`; `faqHref` adopted in `src/lib/search/documents.ts` and `src/lib/concierge/knowledge.server.ts` |
| A6 | Home (3.2), with B's `DeparturesPreview` |
| A7 | `/search`, `/concierge`, `/journey` (My needs moved in, `#my-needs`), `/offline`, the 404s and `global-not-found` (banner and legal paragraph) |
| A8 | Owned specs updated, `round15-shell` and `round15-home` written, budgets for A's pages, fix log |

**Stream B, airports** (riskiest first)

| Step | Work |
|---|---|
| B1 | Local nav and `SectionsSheet` in `src/app/[lang]/[airport]/layout.tsx` on every airport page (hub and flight detail included), both drawn from `airportNav`; the band and tab strip removed from use; `data-page-type` for scroll padding; Pangkor-type airports without Sections; `DeparturesPreview` exported. Tests LN-T1 to LN-T6 |
| B2 | Shops directory: first 24 + static `hidden="until-found"` group, "Show all 214", Category beside Kind, Area filter (3.8; J4) |
| B3 | Hub templates (full, short, directory-only) from `airportNav`; the plain-text "Not in this prototype yet" line; `hubFacts` (3 rows) and its unit tests; the Pangkor empty-section bug |
| B4 | Section template and every section (3.6, 3.8): h1s equal to labels; board Filter; map side panel and closed "Not on the plan"; facilities one list with a row per category and the side switch, keeping `kul-t1-fast-track` and `kul-t2-fast-track`; transport rows (record ids as row ids, `transport-pen-car-rental` kept) and the one "Between the terminals"; parking switch with "Other dates" and desktop table; lounges merged list (all 4 extra entries); transit (KLIA, BKI, KCH); outlet; flight detail (local nav, step-1 guide link, queue estimates in `src/lib/journey/`); `faqHref` in `journey-content.ts` and `transport-data.server.ts` |
| B5 | Coming-soon template (`noindex`); national pickers including the new `/transit`, and `pickerValues`; `/airports` and the map's only home; short transit pages for PEN, LGK, SZB (`noindex`); the meeting route with its guard and `meetingRows` (agreeing with `hasMeetingPage`) |
| B6 | Owned specs updated, `round15-airport` and `round15-sections` written, budgets for B's pages, fix log |

**Stream C, help, guides, notices, corporate, about and legal**

| Step | Work |
|---|---|
| C1 | Help centre (9 tiles first, contact row `#contacts`), help topic template with its one exit row, the 3 topics removed from the registry with their questions moved (FAQ ids kept), the one contact page with `#corporate-office`; delete `corporate/contact/page.tsx`; `faqHref` in `who-handles.tsx`, `help-search.tsx` and `help/page.tsx`; help topic "Baggage" relabelled |
| C2 | Corporate local nav (same scroll mode as airport pages), company overview and pages; the disclaimer card removed from 24 pages; Our airports' 4 figures |
| C3 | Notices page grouped by place, demonstration panel after the list (its text is S0's) |
| C4 | Travel guides index and guide template; "For your airport" and "Meeting someone at" lines; guide "Baggage" relabelled "Packing and bags"; "Transit at KLIA" tile |
| C5 | About this prototype (`#labels`, `#gaps`, `#gaps-{code}`, coverage, roadmap, design-system link, the moved FAQ ids), `/accessibility` as the short assistance hub (`#settings`, `#statement`, the My needs line, the Calm rooms row) and the new statement route, privacy, terms, credits closed groups with per-asset anchors and page groups |
| C6 | Owned specs updated, `round15-content` written, budgets for C's pages, fix log |

**I, integration**

| Step | Work |
|---|---|
| I1 | Merge S0 → B → A → C; resolve; build; route table; the 7.3 checklist |
| I2 | Delete dead files once unused (grep proves it): `airport-bar.tsx`, `section-nav.tsx`, `journey-modes.tsx`, `mode-quick-actions.tsx`, `notice-strip.tsx`, `home-ops-status.tsx`, `departing-now.tsx`, `journey-teaser.tsx`, `shop-dine-strip.tsx`, `concierge-questions.tsx` (if unused), `provenance-legend.tsx`, `prototype-note.tsx`, `scope-chips.tsx`, `glance-panel.tsx`, `who-handles.tsx`, `PRIMARY_NAV` and its helpers, and the rest the streams list; delete unused dictionary keys and CSS; rewrite or remove the old assertions listed as expected failures |
| I3 | `design-system.md` (component inventory, data density, responsive rules, section 16 rewritten, a new navigation section), `direction.md` if it describes the old nav; design-system page specimens |
| I4 | Full acceptance (section 8); screenshots `round15-*.jpg`; `round15.md` |

---
## 8. Acceptance tests

Run against `next build && next start` (production), Chromium unless stated, at 390 × 844
(`isMobile`, `hasTouch`) and 1440 × 900, in `en` and `ms`, light theme unless stated, with no airport
chosen and again with KLIA chosen (storage set before load), `MA_DEMO_ALERT` unset unless stated.
Screenshots looked at by the tester use `deviceScaleFactor: 1`.

**Listed pages:** `/en`, `/ms`, `/en/kul`, `/ms/kul`, `/en/pen`, `/en/bki`, `/en/kch`, `/en/pkg`,
`/en/kul/flights`, one flight detail, `/en/kul/map`, `/en/pen/map`, `/en/kul/facilities`,
`/en/kul/transport`, `/en/pen/transport`, `/en/kul/parking`, `/en/kul/shop-dine`,
`/ms/kul/shop-dine`, one outlet, `/en/kul/lounges`, `/en/kul/transit`, `/en/bki/transit`,
`/en/kch/transit`, `/en/pen/transit`, `/en/kul/meeting`, `/en/pkg/meeting` (designed 404),
`/en/pen/shop-dine` (coming soon), `/en/map`, `/en/transit`, `/en/shop-dine`, `/en/flights`,
`/en/airports`, `/en/help`, `/en/help/baggage`, `/en/help/contact`, `/en/guides`,
`/en/guides/departing`, `/en/notices`, `/en/journey`, `/en/search`, `/en/concierge`, `/en/offline`,
`/en/corporate`, `/en/corporate/about`, `/en/corporate/leadership`, `/en/corporate/news`, one news
article, `/en/about-this-prototype`, `/en/accessibility`, `/en/accessibility/statement`,
`/en/privacy`, `/en/credits`.

### 8.1 Budgets (BU)

| ID | Check |
|---|---|
| BU-T1 | `round15-budgets.mjs` on every listed page (and every page of its type for the hub, picker and corporate types): page height within its BU-1 row at 390 in EN and MS; home ≤ 3,300, hubs ≤ 2,600 and footer ≤ 680 at 1440; no page more than 10 % taller at 1440 than at 390, and no `<details>` closed at 390 is open at 1440 (design system exempt) |
| BU-T2 | First-screen choices within BU-2 by page type, at both widths, both languages, nothing chosen and KLIA chosen, counted once per path (a fragment does not make a path distinct) |
| BU-T3 | At most 4 groups on any first screen, the alert strip counted as its own group when shown (BU-2a); at most one search field besides the header Search (BU-2b) |
| BU-T4 | Chrome on the first screen and sticky chrome after scrolling 600 px down within BU-5 on every page type, the home, airport and corporate columns included; and again with `MA_DEMO_ALERT=on` (each first-screen figure + 44 px). The second run needs a build made with `MA_DEMO_ALERT=on` (the variable is build-time); the script fails any page that does not show the strip in that run (BU-5a, round 15 verify V2-07) |
| BU-T5 | Small print, with every overlay closed: no 844 px (phone) or 900 px (desktop) screen of any listed page has more than one 12 px run or more than two 14 px secondary-colour non-link runs, tags and the footer's `[data-legal]` paragraph excepted (BU-6a); no card or row has two `[data-tag]`; no first screen has more than 3 |
| BU-T6 | Zero elements matching the legend texts outside `/about-this-prototype`; zero "N sources" toggles; at most one `[data-sources]` disclosure per page; at most 3 visible links to `/about-this-prototype` per page (BU-6c, BU-6d) |
| BU-T7 | Repetition: within `<main>` on each first screen, no path appears on two controls (links in the alert strip, concept banner, header, local nav and bottom bar are not compared with `<main>`); no two first-screen controls open the same panel (`aria-controls`); the departures preview (`[data-block=departures-preview]`) appears at most once per page and only on home and hubs; no page shows the same notice twice except the round-14 notices-page example (BU-6e to 6g) |
| BU-T8 | Navigation sizes within BU-4: header menu buttons = 4, tools = 3; local nav items 3 / 2; corporate local nav 2 on every corporate page; every menu panel ≤ 3 columns and ≤ 9 items per column; phone Menu level 1 ≤ 10 controls and its sheet's scrollHeight ≤ the viewport at 390 × 844 **and 390 × 664**, 100 % text, EN and MS; each level 2 likewise, with a 52 px header row and ≤ 12 rows; Sections panel ≤ 12 choices |
| BU-T9 | Answer first: on every section page `[data-answer]`'s top is < 600 px at 390 and < 700 px at 1440, in both languages |
| BU-T10 | "Not published" (and the Malay string) appears at most 3 times per page, and only inside an element that also contains a link or the words "ask" / "check" (BU-6h) |
| BU-T11 | Media: at most one `<video>` per page and only on `/en` and `/ms` at ≥ 768 px; at most one Pause control per page; no image in the first screen of any section page except the map's plan (BU-7) |
| BU-T12 | Type sizes: `scripts/qa/type-sizes.mjs` reports ≤ 8 distinct sizes on every page and ≤ 6 on hubs and pickers (should; failures logged) |
| BU-T13 | Headed blocks: every section page has at most 6 visible `h2` inside `<main>`, the Sources and dates disclosure not counted (BU-6i) |

### 8.2 Navigation (NV, LN)

| ID | Check |
|---|---|
| NV-T1 | Desktop menus: 4 `<button aria-expanded aria-controls>` in the header, no `role="menu"` or `menuitem` anywhere; Enter, Space and click open; hover opens after ≥ 150 ms and never on touch; Escape, outside click and Tab past the last item close and return focus to the button; switching buttons swaps panels; the panel follows its button in DOM order |
| NV-T2 | With JavaScript disabled, every menu item is an `<a href>` in the server HTML (Find a flight and Display settings included) and every href answers 200 (or a single 308 to a 200); with nothing chosen, section items point at the national pickers, and Shops and food straight at `/kul/shop-dine` |
| NV-T3 | With KLIA chosen, after hydration every section item points into `/kul/…`; Penang chosen: every item is still listed (the panels keep their shape), offered ones point into `/pen/…`, Shops and food points at `/kul/shop-dine` and Transit at `/transit`, and "In the terminal" keeps its title (not every item is offered at Penang); CLS of the swap is 0 |
| NV-T4 | Menu contents equal `site-tree.ts` (snapshot per language): every guide, every help topic and every corporate page is named; each destination has one home menu and no cross-reference; one label per destination and one destination per label across menus, the phone Menu, the footer, tiles and Sections, except the three P11 forms; About this prototype is not under "More from Malaysia Airports" |
| NV-T5 | Phone Menu: level 1 has the 9 controls of 2.6 on one screen at 390 × 664 and 390 × 844; each level 2 is a 52 px header row ("‹ Menu", title, close) and single-column 48 px rows; "‹ Menu" returns focus to the row that opened it; focus is trapped and the page `inert` while open; Escape closes; every footer link is reachable through the Menu (Search through the bar's Search › "Open the search page") |
| NV-T6 | Chooser: KLIA is one row; choosing Penang from `/en/kul/transport` goes to `/en/pen/transport`; choosing Penang from `/en/kul/shop-dine` goes to `/en/pen` (Penang offers no shops); choosing from `/en/help` goes to the hub; choosing from `/en/parking` goes to that section at the airport; terminal defaults to All; on airport pages the header button is named "Change airport" and opens the chooser; on other pages with an airport chosen it opens the Sections sheet with "Change airport" |
| NV-T7 | Footer: exactly one `[data-footer-directory]` is visible at each width; its links equal the site tree's footer list (snapshot per language) and include `/offline`; with none chosen the Meeting someone row names KLIA, Penang and Kota Kinabalu; with Penang chosen no footer link leads to a not-offered page (Shops and food → `/kul/shop-dine`, Transit → `/transit`); at 390 the six `<details>` are closed and the footer is ≤ 700 px; find-in-page for "Lost property" opens the Help column (Chromium); the `[data-legal]` paragraph is the only 12 px text; no Design system link |
| NV-T8 | Search palette: empty state's first item is "Ask the concierge"; the last row is always "Open the search page"; flight results carry one Demo tag on their group and the footnote appears only when a flight result is listed; a question shows "Ask the concierge: '…'" as the last result row |
| NV-T9 | Links that did not exist: `/offline` from the footer and the phone Menu; `/guides/departing` from the flight detail's step 1, the Travel guides menu and the footer; `/lounges`, `/map`, `/parking` and `/transit` from the At the airport menu and the footer; `/kul/meeting` from the board's Arrivals view, the hub's Meeting row and the Flights menu |
| NV-T10 | Display order: the home grid (Transit left out), the hub grid, the Sections panel, the At the airport menu, the phone Menu level 2, the footer and the pickers list sections in `SECTION_DISPLAY_ORDER` |
| LN-T1 | Every page under `/[a]` (sample: every listed airport page) has one `[data-local-nav]`: 3 items at 1440, 2 at 390; the name links to the hub; no code chip; the band and tab strip are absent; Pangkor has no Sections button. Every corporate page (the overview included) has the corporate local nav with Sections |
| LN-T2 | Sections panel: lists exactly `airportNav(airport)` (offered sections in display order, plus Meeting someone at KUL, PEN, BKI), Overview and Change airport, and **equals the hub's grid and Meeting row** link for link; no terminal switch, no Travel notices tile, no "Not at" line; the current page is `aria-current="page"`; ≤ 12 choices |
| LN-T3 | Sticky (1440): after scrolling 600 px down on an airport page and on a corporate page, the global header is out of view and the local nav's top is 0; scrolling up 100 px reveals the header above the local nav; no "On this page" bar is sticky; on any other page the header stays at top 0. Same at 390 with the bottom bar fixed |
| LN-T4 | Anchors: `/en/kul/transport#between-the-terminals`, `/en/about-this-prototype#labels`, `#gaps-kul`, a directory letter group, `/en/notices#notices-kul` and `/en/corporate/about` jump chips land with their target fully below the sticky stack at both widths |
| LN-T5 | `offeredSections` unit test: KUL 8, PEN 6 (no shop-dine, no transit), BKI 6 (no map, no shop-dine; transit from its 3 immigration notes), KCH 2 (flights, transit from `kch-domestic-departure-documents`), LGK 1, SZB 1, PKG 0; it agrees with the notes the transit page renders; `sectionsForContent` unchanged; `legacy-redirects.test.ts` passes unchanged |
| LN-T6 | No tile, menu item, Sections entry or footer link leads to a not-offered page (coming-soon or short transit page) in any airport context (crawl); every not-offered page is `noindex` and absent from the sitemap; each hub with missing sections names them once, as plain text with one link to `#gaps-{code}` (or `#gaps`) |

### 8.3 Pages (PG)

| ID | Check |
|---|---|
| PG-T1 | Home: at 390, all 9 Explore tiles are fully above the bottom bar at scroll 0 with the demonstration strip shown, in EN and MS at 100 % text, and each tile is 88 px tall; at 320 no tile label overflows (soft hyphens); at 1440 they form one row above the fold; with KLIA chosen the grid's h2 is still visually hidden, there is no "Change" link, offered tiles link into `/kul`, and no tile is removed or added |
| PG-T2 | Every airport hub (all 39, both languages): its tiles equal `offeredSections` in display order and its Meeting row exists exactly where `hasMeetingPage`; all of them are fully on the first screen at 390 (EN and MS, with a status line present) and 1440; directory-only hubs have no tile grid and no empty `<section>` inside `<main>` (the Pangkor bug) |
| PG-T3 | Help centre and Company overview show all 9 tiles on the first screen at 390 and 1440; Travel guides shows all 12 at 1440; every tile's accessible name equals its visible label |
| PG-T4 | Block order: for every page spec in section 3, the `data-block` names inside `<main>` appear in the specified order, and no block marked Remove in section 4 is present (by `data-block` name or text fixture) |
| PG-T5 | Section pages: no photo band, no element with `type-eyebrow` inside `<main>`, one h1 whose text equals the site tree's label for that section in that language ("Transport", "Parking", "Transit", "Meeting someone") |
| PG-T6 | Meeting pages exist for exactly the airports where `hasMeetingPage` (KUL, PEN, BKI today) and `meetingRows` agrees; every row link answers 200; `/en/pkg/meeting` and `/en/kch/meeting` answer 404 with the designed page and are linked from nowhere; the Arrivals view of `/en/kul/flights` shows "Meeting someone? ›" and `/en/kch/flights` does not |
| PG-T7 | Parking at 390: with JavaScript disabled, the 1 / 3 / 7-day switch changes the shown price and "Other dates" is hidden; with JavaScript, "Other dates" opens the form in place; each row's disclosure holds "Space now" with its Demo label. At 1440 one table with a Demo label in the Space now header. Each rate is printed once per page |
| PG-T8 | Directory: 24 tiles visible on first view; all 214 tile links in the server HTML; "Show all 214" reveals the rest with no shift above it; with JavaScript disabled all 214 are visible; following a letter link into the hidden group reveals it in Chromium; Category is visible beside Kind (chips at 1440, a select at 390); the Area filter appears for a terminal only when ≥ 80 % of its outlets have an area |
| PG-T9 | Facilities: one list of kinds with a row for every `FACILITY_CATEGORIES` value present for the airport and every services-list kind (Calm rooms, Viewing areas and Other at KLIA included); every place row shows terminal and side of security; the side switch hides the other side's rows with JavaScript disabled; `/en/kul/facilities?t=T1#kul-t1-fast-track` opens the Fast Track row in view |
| PG-T10 | Flight detail: local nav present; step 1 links `/guides/departing`; queue estimates appear only in the security step, with one Demo label; no "AirAsia at KLIA" block |
| PG-T11 | Transport `#between-the-terminals` is the only element on the site with the terminal-change warning text; Transit links to it when the plan changes terminals; the taxi scam rule appears once on Transport; `/en/pen/transport#transport-pen-car-rental` lands on Penang's car-rental row |
| PG-T12 | Lounges: one list (no "Also described above"); a fixture of every lounge, hotel and rest name in **both** of today's lists on `/en/kul/lounges` (the curated cards and Malaysia Airports' list, KLIA Global Lounge, Travel Club Lounge & Bar, Malaysia Healthcare Concierge & Lounge and Sama-Sama Express at Terminal 2 included) finds each name exactly once; "Rest airside or landside?" is on `/kul/transit` and not on Lounges |
| PG-T13 | Exits and hand-offs: every help topic ends with the one contact row ("Still need help?"); `/accessibility` has the line "Tell us your needs: My journey › My needs" linking `/journey#my-needs`; Help's tiles and every Common questions link resolve without a 308 (built by `faqHref`) |

### 8.4 Completeness (CM)

| ID | Check |
|---|---|
| CM-T1 | Unit (S0; expected to pass from I1): every page path the app can render, `staticRoutePaths()` plus every `generateStaticParams` (both locales), is either a site-tree node, a not-offered or redirect page the tree lists as such, or a JSON or plan route; every site-tree page node exists among them; `sitemapPaths()` equals the tree's indexable nodes (no redirect source, no not-offered page, no one-airport picker); computed depth from home ≤ 4 on the phone and ≤ 3 on desktop under the BU-3 rules |
| CM-T2 | E2e crawl from `/en` and `/ms`, following only what a visitor can press (visible links, plus one opened menu, sheet, panel, footer `<details>` or in-page reveal per step; on desktop the footer counts as reachable from any page, on the phone it does not): reaches every sitemap page within the BU-3 counts; the report lists the path to each |
| CM-T3 | Every URL in `e2e/fixtures/round14-urls.txt` (HEAD `93494fd`'s full route list of S0.1, coming-soon, flight detail, JSON, plan, shortcut, legacy and `SITEMAP_EXCLUDED` URLs included, both locales) returns 200, or one 307/308 hop to a 200 (or the designed 404 where it was a 404 at HEAD); none newly returns 404; no redirect chain |
| CM-T4 | The 4 new redirects return 308 with the exact `Location` (fragment included for `/corporate/contact`) in both locales, and the landing page shows the target in view |
| CM-T5 | Canary facts: for **every section-4 row whose "Now lives at" names a destination**, whatever its verdict, a fixture entry (block ID, URL, a text snippet) is found in that page's server HTML (closed disclosures included); for example the KLIA corporate office address on `/help/contact`, "Rest airside or landside" on `/kul/transit`, the source coverage counts on `/about-this-prototype`, the accessibility targets on `/accessibility/statement`, My needs on `/journey`, the terminal guidance on `/help/terminals`, "Programmes are listed on the portal" on Careers, the 4 "How busy" figures on Our airports |
| CM-T6 | Every guide (11), help topic (8 kept), corporate page (8 + overview) and news article (14) is linked from at least one menu or the footer or its index page, and from search (`search-index.mjs`) |
| CM-T7 | Anchors: every legacy, shortcut and new redirect `Location` with a fragment, every href with a fragment in `/search/index.json` and in the concierge link table, every FAQ link and every anchor of the 2.10 table resolves with status 200 (after at most one redirect) and its id present in the HTML |
| CM-T8 | Fact inventory: every record in `e2e/fixtures/round14-facts.json` (each airport's facilities, outlets, transport options, car parks, lounge, hotel and rest facilities and notices, and every corporate fact at HEAD) appears, by name or by its id attribute, in the server HTML of at least one page (closed disclosures included) |

### 8.5 Both languages (LG)

| ID | Check |
|---|---|
| LG-T1 | BU-T1 to BU-T13 pass in Malay with the Malay limits |
| LG-T2 | The desktop nav shows all 4 menus without the Menu button from 960 px (EN) and 1,120 px (MS) at 100 % text; at the site's 125 % text setting the header does not overflow at those widths (else the container-query fallback applies, 2.1) |
| LG-T3 | No label overflows or is cut (`scrollWidth ≤ clientWidth`, no ellipsis) in tiles, menu columns, the local navs, the Sections panel and the phone Menu at 320, 390 and 1440 px in both languages; tile names take at most 2 lines (soft hyphens allowed) |
| LG-T4 | Dictionaries: EN and MS keys equal (`tsc`); every new string exists in both; "Plan your journey" / "Rancang perjalanan" is gone from navigation; the D-18 labels are used everywhere their destination is named |
| LG-T5 | The demonstration strip is one line (≤ 44 px) at 390 in both languages at 100 % text; at 125 % and 200 % zoom the full text, Demo tag and Details stay visible with no horizontal scroll |

### 8.6 Accessibility (AX)

| ID | Check |
|---|---|
| AX-T1 | axe (WCAG 2.2 A and AA tags, `e2e/support/axe.ts`) 0 violations on every listed page at 390 and 1440, light and dark, with reduced motion; and in these states: each menu open, phone Menu level 1 and each level 2, Sections open (airport and corporate), chooser open, footer phone, the directory after "Show all 214" |
| AX-T2 | Landmarks: one banner, one main, one contentinfo; nav landmarks named ("Main", "{Airport} sections", "Corporate sections", "Footer directory", "Breadcrumb", each open menu by its name); no two landmarks of the same role with the same name |
| AX-T3 | Focus order from the top: skip link, alert Details (where the strip shows), concept banner link, BM / EN, logo, the 4 menu buttons, airport button, Search, My journey, (local nav: name, Sections, Flights), main |
| AX-T4 | Keyboard: every menu, the Sections panels, the chooser, the phone Menu and the footer `<details>` work with keyboard only; desktop panels have no focus trap; phone sheets trap focus and restore it on close |
| AX-T5 | WCAG 1.4.13: a hover-opened panel stays while the pointer moves from button to panel, can be dismissed with Escape without moving the pointer, and stays until dismissed |
| AX-T6 | WCAG 2.4.11: tabbing through every listed page, no focused element is entirely hidden by the sticky header, local nav, A–Z bar or bottom bar |
| AX-T7 | WCAG 2.5.8: menu rows, tiles, local nav items and footer summaries are at least 24 × 24 CSS px (design target 44 px on touch; phone Menu level-2 rows 48 px) |
| AX-T8 | 200 % zoom at 1440 (720 CSS px) shows the Menu-button layout; 320 px wide has no horizontal page scroll on any listed page; at the 125 % text setting no text is clipped |
| AX-T9 | Forced colours and both high-contrast themes: menu panel borders, tile borders, the local nav's current state and the Sections panel's current tile are visible (screenshots) |
| AX-T10 | Accessible names: airport button by state ("Choose an airport" / "KLIA: sections and change airport" / "Change airport"); Sections and menu buttons expose `aria-expanded`; tile names equal their visible labels; icons `aria-hidden` |

### 8.7 Reduced motion (RM)

| ID | Check |
|---|---|
| RM-T1 | With each reduced-motion source separately (context `reducedMotion: 'reduce'`; the site setting): opening and closing menus, the Sections panels, sheets and phone Menu level 2 starts no animation or transition with a non-zero duration (`document.getAnimations()` empty), and the header's scroll-away on airport and corporate pages happens without a transition |
| RM-T2 | Round-14 M-T2 to M-T8 and M-T12 to M-T14 pass on the listed pages (nothing above the fold hidden; complete with JavaScript off; nothing left below opacity 1) |
| RM-T3 | Under reduced motion the home hero shows its poster still, no `<video>` is attached and no Pause control exists (round 11) |

### 8.8 Layout shift (CLS)

| ID | Check |
|---|---|
| CLS-T1 | CLS ≤ 0.01 at 4× CPU on `/en`, `/ms`, `/en/kul`, `/en/kul/transport`, `/en/kul/shop-dine`, `/en/help`, `/en/corporate`, with KLIA chosen before load (so the menus', grid's and footer's airport swap happens after hydration) and with nothing chosen. **Lead amendment L-9 (2026-12-14):** the two micro-shifts at hydration go, at every width (the round-15 verification found them at 390 as well as 1440): on airport pages the header's airport button reads "Change" from the first paint (the route knows the airport; a head script marks the page before the header is parsed, and round 15 verify gives the home's demonstration strip and a remembered airport's name the same treatment, V4-03, V4-08), and the hub clock's placeholder reserves the time's width (tabular digits, "--:--" in a slot sized by "00:00") |
| CLS-T2 | Opening and closing each menu, the Sections panels and the chooser moves no page content (overlay; layout-shift entries 0 outside input) |
| CLS-T3 | The header's hide and reveal on airport and corporate pages and the footer's two renderings cause no layout shift; "Show all 214" shifts nothing above the button |
| CLS-T4 | Every existing CLS test passes at its current threshold (round-14 W-T3 list); `scripts/qa/layout-shift.mjs` max ≤ round 14's |

### 8.9 Honesty (HO)

| ID | Check |
|---|---|
| HO-T1 | The concept banner text equals the dictionary strings exactly, in both languages, and the trademark credit is in the footer's legal paragraph, on **every URL of the CM-T3 fixture that answers 200**, plus one unknown URL under `/en` and one outside `[lang]` (`global-not-found`) |
| HO-T2 | Every surface of HO-2 shows exactly one Demo label, in both server HTML and hydrated state, in both languages: including the home hero field's results, a flight number typed in the palette and on `/search`, and one flight question and one queue question asked of the concierge; in every scrolled view of a board at 390 at least one demo label is visible (round-14 F-T9) |
| HO-T3 | On detail pages every fact that had an Official, Estimated or Suggestion tag at HEAD still has it (fixture of 30 sampled facts across Transport, Parking, Facilities, Lounges, guides and corporate); Good-to-know and meeting rows carry their fact's tag; tiles carry none |
| HO-T4 | Unit (B): every `hubFacts`, `meetingRows` and `pickerValues` entry resolves to a content record; its tag equals the record's provenance; a simulated value carries Demo in both states; the KLIA Ekspres fare row keeps its date |
| HO-T5 | Every page with facts has exactly one Sources and dates disclosure containing a link to `/about-this-prototype#labels`; on airport pages also `#gaps-{code}` where About this prototype has an entry for that airport, else `#gaps`; every linked anchor exists |
| HO-T6 | No corporate disclaimer card, no footer prototype card, no legend block, no per-card source toggle anywhere (selectors and texts from HEAD) |
| HO-T7 | `MA_DEMO_ALERT` unset and `home`: the demonstration strip is only on `/en`, `/ms`, `/en/notices`, `/ms/notices`; `on`: on every URL of the CM-T3 fixture that answers 200; `off`: none; a real critical-notice fixture shows on every page in all settings and is never shortened (unit, `vi.stubEnv`; plus one optional CI build with `on`) |
| HO-T8 | Credits: on every listed page, every rendered `<img>` or `<video>` whose manifest licence is CC BY or CC BY-SA is named in the page's credits line or in the `/credits` page group it links to; every such asset in the manifests has an anchor on `/credits` |

### 8.10 Suite and whole site (SU, W)

| ID | Check |
|---|---|
| SU-T1 | `tsc`, `eslint`, `vitest` pass with 0 errors; the full Playwright suite passes in both projects. **No spec file is deleted.** Every assertion removed because its block is gone is replaced by one that checks the block's new home or its absence on purpose; the mapping (old file:line → new file:line) is in the fix logs |
| SU-T2 | No existing threshold is relaxed except those this spec changes on purpose (A-T6 demonstration line count; round-14 alert tests that assert the demonstration on every page, now run with `MA_DEMO_ALERT=on` or rewritten to the default; the round-14 P-T1 grid list; S-T7 measured after "Show all"; F-T13 re-measured under the local nav); each is listed in `round15.md`. **Lead amendment L-7 (2026-12-14):** F-T12 (board append, long tasks ≤ 50 ms) and S-T7 (directory filter INP ≤ 200 ms) keep their thresholds; their cause is found and fixed, or, where it cannot be, documented with measurements and cause |
| SU-T3 | The `next build` route table shows every page route with the same marker as at HEAD; the three new routes are static (`○` or `●`); no route becomes dynamic; `shop-dine` stays `ensureStatic = 'navigation'` |
| SU-T4 | First-load JS per route not above HEAD's + 6 KB gzip (the menus' client component, shared); routes that lose the concierge button and the mode tabs should fall; each crossing is listed. HEAD is `93494fd` (line 6). **Lead amendment L-6 (2026-12-14):** the Flights picker's +24.7 KB is fixed by loading its field lazily, as the home's hero search does; for the routes at +6.1 to +7.0 KB the shared cause is found and trimmed where reasonable, else documented with its numbers; dead CSS is removed and the first-load CSS figure reported |
| SU-T5 | Lighthouse on the 6 `lighthouserc.json` URLs, 3 runs each: median performance and LCP not worse than round 14's report by more than 3 points / 150 ms; CLS ≤ 0.1; TBT ≤ 200 ms |
| SU-T6 | `scripts/qa/crawl-static.py` and `crawl-rendered.mjs`: no broken internal link; `canonical.py`: canonical and hreflang on the new routes; the sitemap lists `/accessibility/statement`, `/transit` and the meeting pages and drops the 4 redirect sources, every not-offered page and every one-airport picker (expected to pass from I1); `search-index.mjs` finds every guide, topic and corporate page |
| W-T1 | Reviewers' visual pass at 390 and 1440, both languages, both themes: home, KLIA hub, Penang hub, Pangkor hub, a picker, transport, parking (phone switch and desktop table), the directory, a menu open, the phone Menu levels 1 and 2, Sections open, the phone footer, Help, Travel guides, Company overview. Retaken as `docs/design/redesign-preview/round15-*.jpg` beside the round-14 set |

---
## 9. Risks and decisions for the owner

### 9.1 Risks

| Risk | Mitigation |
|---|---|
| The calmer site reads as thinner to Malaysia Airports | Completeness is visible in three places: one hover on any of the 4 menus names every destination; every hub's first screen shows every section; the footer names every page type and the index of the rest. The cut list shows that only copies and empty statements were deleted, and CM-T8 proves every fact record is still on a page. Suggested pitch path: open the At the airport menu, then the KLIA hub, then the board |
| The owner misses the demonstration strip on inner pages | The default (home and notices pages) still shows it on the first page the owner opens; `MA_DEMO_ALERT=on` brings back round 14's every-page demonstration without a code change (D-1). A real critical alert shows everywhere in every setting |
| Hover menus fail keyboard, touch or switch users | Disclosure buttons, click first, hover as an extra with intent delay and grace (NV-T1, AX-T4, AX-T5) |
| The header that scrolls away on airport and corporate pages disorients readers | It returns on any upward scroll; the local nav keeps the place's name and Sections; D-8 offers both bars sticky (144 px desktop, 195 px phone with the bar) |
| Malay labels overflow menus, tiles or the header | Malay-first sizes (measured widths, proposal A 2.1), two-line tile slots with soft hyphens, today's shorter Malay h1 kept, language-specific breakpoints, LG-T2 and LG-T3 at 125 % text |
| "Di lapangan terbang" (menu) next to "Pilih lapangan terbang" (airport button) reads as two airport controls | Different verbs and the button's pin icon and gold edge; on airport pages the button reads "Tukar"; checked by a native reader before release (D-13) |
| Counting immigration notes as transfer facts makes Transit look richer than it is at BKI and KCH | Their Transit page shows exactly those notes with their tags and no planner (3.9); D-17 offers the strict rule (KLIA only) |
| Network links that skip a one-airport picker change when a second airport gains the section | The rule is computed in the site tree, so it reverts by itself; the picker URL keeps answering throughout |
| The site-tree module becomes a bottleneck | Frozen after S0; changes through the lead as one small commit merged into all branches |
| Many specs assert removed blocks | Whole-file ownership, replacement tests in the breaking stream's own spec, mapping table, no file deleted (SU-T1) |
| `hidden="until-found"` support varies by browser | Where it is unsupported it acts as plain `hidden`: the button, filters and search (JavaScript) still reveal every tile, and with scripting off the `@media (scripting: none)` rule shows all 214. Support per browser is recorded in the fix log |
| Good-to-know facts look like official claims | Each carries its fact's tag and comes only from the linked page's content module (HO-3, HO-T4) |
| A new Meeting page adds content to verify | It reads existing modules only and is published only where 4 of 7 rows have airport facts (PG-9) |
| Budgets set at the estimate plus 15 % fail because an estimate was wrong | S0.1 measures the baseline; a budget changes only by a spec change agreed with the lead, never quietly in a fix log, so the page is shortened first |

### 9.2 Decisions for the owner (defaults in this spec)

| # | Decision | Default in this spec | Alternative |
|---|---|---|---|
| D-1 | Where the demonstration alert shows | Home and notices pages only (`MA_DEMO_ALERT=home`), one line on phones that says what the strip is for: "Critical alerts show here." / "Amaran kritikal di sini."; real critical alerts on every page | `MA_DEMO_ALERT=on`: every page, as in round 14. *Note (round 15 verify, V3-10; D-1 unchanged):* the variable is read **at build time** (`next.config.ts` inlines it and every page is prerendered), so switching needs a rebuild and redeploy with it set; setting it on `next start` or as a runtime variable changes nothing |
| D-2 | Shops directory first view | First 24 tiles + "Show all 214", all in the static HTML; letters, filters and search show every match | Round 14's D-14: all 214 at once (32,109 px on a phone) |
| D-3 | Video | Only on the home hero, at 48 rem and wider; phones and hubs show stills; 7 Pause controls go | Video on hubs and on phones too, each with Pause |
| D-4 | Photo and video credits | One end-of-page line naming every CC BY / BY-SA asset on the page (or "Photo credits for this page ›" to its group on `/credits`); nothing printed on the photograph | Keep the credit on the photograph, or credits page only |
| D-5 | "Plan your journey" | Renamed "Travel guides" / "Panduan perjalanan" | Keep the old name |
| D-6 | Corporate in the global nav | Not a menu: Help's "More from Malaysia Airports" column (company overview and its 8 pages), a phone Menu row, a full footer column | A fifth menu, "Malaysia Airports" |
| D-7 | Choosing an airport | Always navigates there (the same section on a section page if offered, else the hub) | Sets the context only, as the header does today |
| D-8 | Header on airport and corporate pages | Scrolls away; the local nav sticks; the header returns on scroll up | Both stay sticky (144 px of sticky chrome on desktop) |
| D-9 | KLIA in the chooser | One choice, "KLIA · Terminals 1 and 2"; the terminal defaults to All and is set on the board, map and directory | T1 and T2 as two separate first choices, as today |
| D-10 | Meeting someone | One page each at KLIA, Penang and Kota Kinabalu (6 pages with Malay), linked from the Flights menu, the hub, Sections, the board's Arrivals view, the Arriving guide and the footer | No page; the Arriving guide's "Being met?" step only |
| D-11 | How hubs give answers | Icon-and-name tiles, plus one "Good to know" block of at most 3 facts per airport hub | An answer line on every hub tile (2-column tiles; not all sections on the phone's first screen), or Apple-style story screens (longer) |
| D-12 | The home grid's 9 tiles | Flights, Terminal map, Facilities, Shops and food, Lounges, Transport, Parking, Travel guides, Help (Transit is in the airport grids, menus and footer) | Transit instead of Travel guides |
| D-13 | Malay menu label | "Di lapangan terbang", checked by a native reader against the "Pilih lapangan terbang" button | "Lapangan terbang" or "Di terminal" |
| D-14 | Provenance tags | Official, Estimated and Suggestion tags stay on facts where they live; facts shown elsewhere keep their tag; tiles and counts carry none | Official as the untagged default (proposal C's D-1; reverses a round-14 must-keep) |
| D-15 | Design system page | Out of the footer; one link from About this prototype; URL and `noindex` kept | Keep it in the footer |
| D-16 | Corporate contact | `/corporate/contact` redirects to `/help/contact#corporate-office` (one contact page) | Keep a separate corporate contact page |
| D-17 | What counts as a transfer fact | An inter-terminal option, or a transit or immigration note (what the transit page shows today): Transit at KLIA, Kota Kinabalu and Kuching | Inter-terminal options and transit notes only: Transit at KLIA alone; Kota Kinabalu's and Kuching's documents notes stay on their notices and guides |
| D-18 | Labels that clashed | Help topic "Baggage" → "Delayed or damaged bags"; guide "Baggage" → "Packing and bags"; `/corporate` → "Company overview"; the accessibility settings section → "Display settings"; every section h1 is its label ("Transport", not "Transport to and from KLIA") | Keep today's labels and accept two pages called "Baggage" |

---

## 10. Changes after critique

Two critics reviewed the first draft (one on completeness and buildability, one on calm and
consistency). Every blocker and major finding is fixed; the minor findings are fixed except the ones
listed under "Rejected, with reasons".

### 10.1 Blockers

| Finding | Change |
|---|---|
| The strict Transit rule could not produce what the draft promised: BKI and KCH have no transit notes and no inter-terminal options, so the draft's own LN-T5 (BKI 6, KCH 2) would fail | The predicate now counts what the transit page already renders as airport facts: inter-terminal options and `transit` or `immigration` notes (`transit/page.tsx:104`). The qualifying records are named (2.5); BKI and KCH get a short Transit page of their own (3.9); the strict rule is D-17 |
| The repetition rule (BU-6e) was broken by the spec's own layouts (Flights tile and bar Flights; hub tile and desktop pill), and the first-screen counts counted those links twice | BU-6e now compares links only within `<main>`; persistent navigation is exempt and a shared path counts once; a fragment does not make a path distinct; no two first-screen controls may open the same panel. Every first-screen count in section 3 was recounted under the once-per-path rule (home 19, KLIA hub 18) |

### 10.2 Major findings

| Finding | Change |
|---|---|
| No Transit picker: three links named Transit landed on Facilities | New route `/[lang]/transit` (3.12); `SECTION_HUBS.transit = '/transit'` (S0.2) |
| CM-T3's fixture came from the sitemap, missing about 540 coming-soon pages, flight details, JSON, plan and shortcut routes; CM-T1 compared against the sitemap | S0.1 builds the fixture from HEAD's prerender and route manifests plus every coming-soon, excluded, flight-detail, JSON, plan, shortcut and legacy URL; CM-T1 compares against `staticRoutePaths()` and every `generateStaticParams` |
| Canary facts covered only Move and Merge rows; several figures and facility kinds could vanish unnoticed | CM-T5 covers every row that names a destination; new CM-T8 checks every fact record at HEAD; Facilities gets a row for every category present (Calm rooms, Viewing areas, Other: KLIA Jungle Boardwalk); Our airports keeps all 4 "How busy" figures |
| The lounge merge was under-counted (4 extra entries, not 2) and had no group for a second Terminal 2 entry or a before-security listing | All 4 entries are named and placed; groups for "Terminal 2 · After security (2)" and "Terminal 2 · Before security, as Malaysia Airports lists it"; disagreements on location are stated in the row; PG-T12 checks every name from both lists |
| Restructured pages would drop anchors that redirects, search, the concierge and other pages link to | New "Anchors that must survive" table (2.10) with owners for each re-point; `faqHref()` (S0) builds every FAQ link to its final URL; new CM-T7 checks every fragment in redirects, the search index and the concierge links |
| BU-3 counted footer links as one tap although the footer is 3 screens down on a phone | The phone Menu gains "About this site" (About this prototype, Privacy, Terms, Accessibility statement, Credits, Offline access), so phones never rely on the footer; on desktop the footer counts as one step by an explicit rule; 2.9's depths were corrected |
| About this prototype sat under "More from Malaysia Airports" | Moved to "About this site"; that group now holds only the corporate pages and ends with "Malaysia Airports website ↗", the official site |
| The credit line credited one photograph on pages that show several | HO-8 and 3.1 rewritten: the line names every CC BY / BY-SA asset, or links to a page group on `/credits`; `PageCredits` and `creditAnchor` are S0's; `images.ts` and `videos.ts` are S0's; HO-T8 checks every rendered asset |
| The ownership default gave B's journey, flights, map, parking and transport modules to A, and the shared content registries to no one | Listed explicitly (7.2): `src/lib/{journey,flights,map}/**`, `parking.ts`, `transport.ts`, `needs.ts` to B; `values.ts`, `index.ts`, `airports.ts`, `images.ts`, `videos.ts` to S0; `src/lib/search/**`, `src/proxy.ts` and `global-not-found.tsx` to A |
| `globals.css` was frozen after S0 but streams needed rules in it | S0 writes every cross-stream rule (the scripting-off reveal, the `:has()` switch, menu and panel states with both reduced-motion overrides, the scroll-chrome transforms, scroll padding per page type) and adds three `@import` stream layers that each stream owns (7.3) |
| D-7 needed changes to S0's frozen `sections.ts` | S0.2 rewrites `sameSectionPath`, changes `SECTION_HUBS` and `HUB_SECTIONS`, and marks `PRIMARY_NAV` deprecated |
| S0 could not pass its own completeness test, and the sitemap would list redirecting URLs; cross-stream dependencies were not named | S0 owns the sitemap exclusions and `hasMeetingPage`; S0.3 implements the scroll-chrome states; CM-T1 and SU-T6 are marked "expected to pass from I1"; B exports `DeparturesPreview`; an I1 checklist names every dependency (7.3) |
| The demonstration strip on about 300 pages was the loudest busy element left | Default changed to home and notices pages (`MA_DEMO_ALERT=home`), `on` as the owner's switch (D-1, J3); the phone text now says what the strip is for; BU-5 restated per page type |
| The airport was named three times at the top of airport pages, and two controls opened the same sheet | On airport pages the header button is a quiet "Change" that opens the chooser; the code chip leaves the local nav; BU-6e forbids two first-screen controls opening one panel |
| Sections appeared in three different orders | One `SECTION_DISPLAY_ORDER` for every surface (2.5, NV-T10) |
| Menus hid sections the chosen airport lacks, so menus changed shape | Network rule: menu, phone Menu and footer items never disappear; a section the chosen airport lacks keeps its network link; hiding happens only inside the airport's own surfaces (2.2, NV-T3) |
| Missing sections were named in up to four places, each linking to empty pages that are not in the sitemap | Named once, as plain text on the hub, with one link to the gaps list; pickers say one sentence; not-offered pages are `noindex`, out of the sitemap and unlinked (2.5, LN-T6) |
| Labels clashed (two "Baggage" pages, Transit under four names, delays under two) and the specified h1s failed PG-T5 | One label per destination (P11, D-18); menu cross-references removed; every section h1 is its label |
| The home grid did not fit above the phone bar by the spec's own figures, and the Malay h1 grew | Box model fixed (260 px hero, 88 px tiles, hidden h2: 688 px against 785); today's Malay h1 kept; soft hyphens in Malay tile words; the hub h1 at `type-display-md` on phones |
| The footer's legal line was 9 runs of small print, failing BU-6a everywhere | Contact, language and Back to top in 14 px ink; the concept and trademark lines as one `data-legal` paragraph, exempt and the footer's only small print |
| Sticky bars stacked again on corporate pages and on pages with "On this page" | Corporate pages use the airport scroll mode; no "On this page" bar is sticky; BU-5 gains the corporate column; LN-T3 covers corporate pages |
| The hub grid and the Sections panel listed different things; the Travel notices tile left the airport and left lone tiles | One `airportNav(airport)` list for both; the Travel notices tile goes (the status line and Help carry notices); Penang and Kota Kinabalu are two full rows of 3 |
| One 5,000 px limit covered every section page, small print ignored 14 px muted lines, and nothing limited headed blocks | Budgets per page at the estimate plus 15 % (BU-1); BU-6a counts 14 px secondary-colour runs; new BU-6i (at most 6 visible h2 on a section page); the alert strip counts as its own group |
| Help topics became dead ends, and My needs moved without a pointer | Each help topic ends with one contact row; `/accessibility` keeps one line to My needs (PG-T13, CM-T5) |

### 10.3 Minor findings adopted

- The Help menu's corporate column lists the overview and all 8 pages (no wrong "All 10" row);
  menu columns may hold 9 items.
- Outlet depth: an in-page reveal is one tap; Shops and food skips its one-airport picker, so outlets
  are 3 taps at both widths.
- Footer airport links follow the network rule, and "Meeting someone" names its three airports; the
  footer claims "every page type, and the index that lists the rest".
- HO-2 covers palette and `/search` flight results, concierge flight and queue answers, and flight-field
  results; HO-T2 exercises them.
- HO-T1 and HO-T7 run on the full route fixture and on unknown URLs; `global-not-found.tsx` is A's;
  HO-T5 falls back to `#gaps`; other airports' `/meeting` is the designed 404.
- Find a flight and Display settings are links, so every menu item is a link.
- The home grid's heading is always "Explore", visually hidden, with no "· Change".
- A section offered at one airport skips its picker in navigation (computed).
- "By section" is not added to `/airports`.
- Parking folds "Estimate your stay" into the switch as "Other dates" and drops the repeated Long Term
  line.
- The terminal switch leaves the Sections panel; the terminal is set on the board, map and directory.
- The departures preview is "Departures at KLIA" in every state; Good to know has at most 3 rows, no
  shop count, the fact as the link, and the fare with its rise ("RM 55, RM 65 from 1 Jan 2027").
- Phone Menu level 2: one header row, cross-references dropped, measured at 390 × 664 too; the Call
  row leaves the Menu.
- Category leaves Filters and sits beside Kind (chips on desktop, a select on phones).
- The Sections button stays on the index pages of both local navs.

### 10.4 Rejected, with reasons

| Suggestion | Why not |
|---|---|
| Rename the Sections button "Explore" / "Teroka" | "Sections" is the owner's own word ("get at a glance of all the sections"). "Explore" is already the home grid's heading, and in a bar beside an airport's name it reads as tourism, not as "everything here". The button keeps "Sections" / "Bahagian"; the other half of the finding (keep it on index pages) is adopted |
| Take corporate out of the Help panel and put "Malaysia Airports ›" in the concept-banner row | Beside "not an official Malaysia Airports website" that link would read as the official site. Both judges kept "More from Malaysia Airports" in the Help menu; the column now lists every corporate page instead |
| Take "Meeting someone" out of the Flights menu | It is the judges' graft for the one task A and C failed, and the Flights menu is where someone meeting a flight looks first. The finding's real problem, a menu item landing on a guide anchor, is fixed: with no airport chosen the row names its three airports |
| A closed, linked "Not at Pangkor yet" list on directory-only hubs, so every coming-soon page has an inbound link | The other critique's rule is adopted instead: coming-soon pages are not destinations; they are `noindex`, out of the sitemap and answer only direct and legacy traffic, so completeness does not require links to them |
| Count a notice about entry or exit documents as the Transit fact | The guide notes the transit page already renders are a closer and testable rule (the page and the predicate agree); the result for BKI and KCH is the same |
| Category as a visible row of chips on phones | About 10 chips need a sideways swipe or 3 lines at 390 px; phones get one Category select beside Kind, desktop gets the chips |
