# Round 15 audit 3: help, guides, notices, corporate and the legal pages

Auditor 3 of 3. Scope: `/en/help`, `/en/help/contact`, `/en/help/baggage`, `/en/guides`, `/en/guides/departing`, `/en/guides/security`, `/en/notices`, `/en/corporate` and every corporate page (about, business, careers, contact, governance, leadership, network, news, one news article, sustainability), `/en/about-this-prototype`, `/en/accessibility`, `/en/credits`, `/en/privacy`, `/en/terms` and `/en/design-system`. Malay spot-checks on 8 of them.

The owner's words this audit answers: "the web feels so busy ... i dont really know where to navigate ... 1. Really remove what is unnecessary 2. Think through where a customer might press and get at a glance of all the sections first before making the next choice rather than dumping everything upfront 3. It still has to be complete nonetheless."

The shell (alert strip, concept banner, header, phone bottom bar, phone menu, footer) is audited in `audit-shell-home.md` (auditor 1). This document repeats only what matters for reaching and reading the pages above.

## How this was measured

- Build: production build of HEAD `93494fd` at `http://localhost:3702`, 13 December 2026. Playwright (Chromium). Phone = 390 x 844, `isMobile`, `hasTouch`. Desktop = 1440 x 900. A fresh context per page, so no airport is chosen. Each page was scrolled top to bottom first so lazy sections and reveals ran, then measured at scroll 0.
- **Height** = `document.documentElement.scrollHeight`. **Screens** = height / 844 on the phone.
- **Block heights** are measured from one section heading to the next (or from the card's own box where stated), so they include the white space that belongs to the block.
- **Choices** = visible links, buttons, fields, tabs, chips and toggles. **Distinct** = one per destination or control (two links to the same URL count once). I used the same rules as auditor 1, with one correction: links inside a **closed disclosure** (`<details>` such as "2 sources" or the corporate "Sections" menu on the phone) are not counted as visible. They are reported separately as "behind a tap".
- **First screen** = anything whose box overlaps the window at scroll 0, including the fixed phone bottom bar. The shell alone supplies **8** first-screen choices on the phone and **15 to 17** on the desktop (auditor 1, section 1).
- **Small print** = provenance labels (Official, Estimated, Suggestion, Demonstration data), "N sources" disclosures, "As of / Checked" dates, photo credits, disclaimers, and every visible run of text at 13 px or smaller.
- **Inbound links** were counted over the server-rendered HTML of all 153 English URLs in the sitemap, split by where the link sits (main content, header, footer).
- Scratch folder (scripts, JSON, screenshots): `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/audit-help-corp/`. Files: `measure.js` (blocks and full-page screenshots), `outline.js` (headings, choices and small print with positions), `regions.py`, `summary.py`, `smallp.py`, `links.py` (inbound-link map), `menus.js`, `cnav.js`, `rects.js`, `sticky.js`, `data/*.json`, `ol/*.json`, `shots/*.jpg` (full-page screenshots), `view/*-sheet.jpg` (the same screenshots cut into side-by-side columns for reading). Screenshot paths below are relative to that folder.

---

## 0. The findings that matter most

1. **These 24 pages add up to 275,642 px on a phone (327 screens).** Leaving out the credits page and the design system, the 22 passenger-facing pages average **8,372 px (9.9 screens)**; the median is about 7,890 px (9.3 screens). Ten of them are longer than 10 screens: about-this-prototype 17.8, accessibility 15.4, leadership 14.7, media centre 14.3, departing guide 13.5, help centre 13.1, corporate about 12.3, guides 11.7, privacy 11.0, corporate overview 10.9.
2. **The "at a glance" list of each area is buried in the middle of its own hub page.** On the phone, the help topics start at y = 1,632 (2 screens down) and fill 2,923 px. The 9 corporate sections start at y = 3,422 (**4 screens down**), after 4 statistics, 2 slogans and 2 portraits. The 11 guides take 6,000 px as tall photo cards. A passenger cannot see what an area contains before scrolling through it.
3. **No menu shows what is inside Help or Plan your journey.** The phone Menu and the desktop navigation list "Help" and "Plan your journey" as plain links (auditor 1, S5 and S10). The 11 help topics and the 11 guides are each at least **3 taps plus 2 to 7 screens of scrolling** from the home page on a phone. The departing guide, the most common passenger task in this area, is linked from **no page outside `/guides`** (not the home page, not KLIA, not Help).
4. **The corporate area is the hardest to reach.** Phone: Menu → scroll the sheet → "Corporate site" (at y = 947, below the first screen of the sheet) → "Sections" disclosure → section: **4 taps plus a scroll**. Desktop: a 12 px "Corporate site" link in the utility bar. The footer lists only 3 of the 10 corporate pages (Corporate, Leadership, The network); the other 7 are reachable only from inside the corporate area.
5. **The same contact channels are printed on 6 pages in this area alone.** The group line +60 3 8777 0000 with its note "This is the group support line, not a number for a specific airport." is in the server-rendered HTML of **45 pages**. In my area: help hero (2 numbers), help "Contact Malaysia Airports" section (5 channels, 1,345 px), `/help/contact` (the same 5, 1,407 px), `/corporate/contact` (6, 1,539 px), `/corporate/business` "Start a conversation" (3, 1,100 px), `/accessibility` (4, about 1,400 px), plus the footer and phone menu on every page.
6. **Hub pages repeat their own topic pages, and topic pages repeat each other.** The help hub carries "Who handles what" (7 rows, 3 of them the same questions as "Common questions" above it), "If it is not resolved" (the 2 answers of `/help/feedback`) and the full contact list (identical to `/help/contact`). The corporate overview repeats 3 traffic figures that are also on `/corporate/network` and in the media centre, the Vision and Brand promise that are also on `/corporate/about`, and the 2 leaders that are on `/corporate/about` and `/corporate/leadership`. The departing guide shows "KLIA Terminal 1: check in on Level 5" as a step and again as the airport note "Check-in is on Level 5", and its gate step again as three gate notes.
7. **Equal-height cards make one-column phone lists twice as tall as their text.** Round 14's proportion rule ("every card in a listed grid is the same size") is applied even when the grid has one column. Every departing-guide airport note is 394 px tall (11 notes, 4,530 px, about 40 % white space). Every media-centre news card is 474 px tall (14 cards, 6,636 px). Every guide card is about 480 px tall. In one column, nothing sits beside a card, so the equal height only adds empty space.
8. **Small print is everywhere.** Across the 22 passenger pages I counted **211 "N sources" disclosures** and **about 180 visible label badges** (Official, Estimated, Suggestion, Demonstration data). The corporate pages also print **about 60 "As of …" dates**. A four-item legend, "How to read this guidance" (405 to 525 px on the phone), closes every help, guide and notices page and the accessibility page. Every corporate page ends with a 320 px card, "An independent concept, not the official corporate website", which is the third disclaimer on the page after the concept banner and the footer card.
9. **Pages full of "not published".** `/corporate/business` lists 7 business areas, and each has a "Dedicated channel: Not published" row; 2 of them add "Nothing further is published that we could verify". `/accessibility` says "not published" 8 times, `/about-this-prototype` 5 times, `/help/contact` shows "Hours and scope not published" 3 times. These statements are honest, but a passenger cannot act on them, and they take more room than the facts.
10. **The accessibility page is two pages in one, 13,002 px.** It holds passenger help (how to ask for assistance, hidden disabilities, accessible facilities) and the formal WCAG accessibility statement (2,440 px on keyboard focus, moving headings and terminal plans). It also duplicates the contacts, the display settings (also in the utility bar panel and the phone menu), and a whole paragraph that `/about-this-prototype` prints word for word ("Not in our sources yet: where the accessible toilets …").
11. **Corporate about is taller on the desktop (10,945 px) than on the phone (10,349 px).** The phone collapses 13 earlier milestones, the group companies, the operating agreements and the awards behind "Show …" toggles. The desktop shows all of them expanded. The calmer pattern already exists, but only on the phone.
12. **The design system is linked from the footer of all 153 pages**, under "Transparency and legal". It is an internal specimen page of **56,886 px (67 phone screens)**. It is already `noindex, nofollow`, `Disallow`-ed in `robots.txt` and absent from the sitemap. Passengers have no reason to see it.
13. **The credits page is 34,573 px (41 screens)** and is linked only from the footer. The hero photo credits ("Photo: Eugene Ormandy, CC0 1.0") on 6 pages in my area are plain text, not links to it. One of them is CC0, which needs no attribution at all.
14. **Labels compete with each other.** "Plan your journey" (the guides) sits next to "My journey" and the bottom-bar "Journey" (saved flights). In Malay the clash is worse: "Rancang perjalanan" next to "Perjalanan". The footer says "The network" but the corporate menu says "Our airports". The phone "Menu" sheet says "Help" while the footer says "Help centre". The desktop navigation marks "Help" as current on `/notices`, yet Travel notices appears in no Help list.
15. **The corporate sub-navigation and the "On this page" chips scroll away.** Only the site header is sticky (checked at scroll 2,500 on desktop). Seven pages carry jump chips: about-this-prototype 7, corporate about 8, accessibility 6, privacy 6, leadership 3, each guide 3, media centre 2. On long pages, those chips are the only local navigation, and they are gone after the first screen.

---

## 1. Every page in one table

| Page | Height 390 | Screens | Height 1440 | Main content 390 | Footer share 390 | 1st-screen choices 390 | 1st-screen choices 1440 | Whole page 390 / 1440 | Behind a tap 390 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/en/help` | 11,081 | 13.1 | 5,473 | 9,117 | 16 % | 12 | 23 | 58 / 62 | 12 |
| `/en/help/contact` | 5,338 | 6.3 | 2,576 | 3,375 | 34 % | 11 | 28 | 44 / 48 | 7 |
| `/en/help/baggage` | 4,438 | 5.3 | 2,306 | 2,474 | 41 % | 11 | 26 | 44 / 48 | 0 |
| `/en/guides` | 9,867 | 11.7 | 5,359 | 7,904 | 18 % | 12 | 22 | 42 / 46 | 0 |
| `/en/guides/departing` | 11,363 | 13.5 | 6,146 | 9,399 | 16 % | 12 | 22 | 36 / 40 | 30 |
| `/en/guides/security` | 7,909 | 9.4 | 4,528 | 5,945 | 23 % | 12 | 22 | 36 / 40 | 17 |
| `/en/notices` | 4,538 | 5.4 | 2,507 | 2,574 | 40 % | 8 | 21 | 35 / 39 | 20 |
| `/en/corporate` | 9,197 | 10.9 | 5,058 | 7,233 | 20 % | 11 | 27 | 42 / 45 | 27 |
| `/en/corporate/about` | 10,349 | 12.3 | **10,945** | 8,385 | 18 % | 17 | **34** | 49 / 53 | **103** |
| `/en/corporate/business` | 7,224 | 8.6 | 3,848 | 5,260 | 25 % | 10 | 28 | 33 / 42 | 24 |
| `/en/corporate/careers` | 4,151 | 4.9 | 2,147 | 2,188 | 44 % | 11 | 28 | 33 / 42 | 14 |
| `/en/corporate/contact` | 5,767 | 6.8 | 3,035 | 3,803 | 32 % | 11 | 31 | 35 / 44 | 19 |
| `/en/corporate/governance` | 7,309 | 8.7 | 3,729 | 5,345 | 25 % | 12 | 31 | **77 / 86** | 17 |
| `/en/corporate/leadership` | **12,428** | 14.7 | 5,348 | 10,465 | 15 % | 14 | 30 | 70 / 80 | 68 |
| `/en/corporate/network` | 7,874 | 9.3 | 4,058 | 5,910 | 23 % | 11 | 27 | 38 / 48 | 42 |
| `/en/corporate/news` | 12,083 | 14.3 | 5,187 | 10,120 | 15 % | 13 | 30 | 48 / 58 | 77 |
| `/en/corporate/news/september-2026-passenger-traffic` | 4,940 | 5.9 | 2,470 | 2,976 | 37 % | 11 | **35** | 41 / 50 | 10 |
| `/en/corporate/sustainability` | 6,397 | 7.6 | 3,392 | 4,433 | 28 % | 11 | 27 | 36 / 45 | 24 |
| `/en/about-this-prototype` | **15,041** | 17.8 | 8,418 | 13,077 | 12 % | 15 | 24 | 46 / 50 | 27 |
| `/en/accessibility` | 13,002 | 15.4 | 8,689 | 11,039 | 14 % | 15 | 24 | 61 / 63 | 26 |
| `/en/credits` | 34,573 | 41.0 | 16,868 | 32,609 | 5 % | 8 | 20 | 163 / 167 | 0 |
| `/en/privacy` | 9,272 | 11.0 | 5,241 | 7,308 | 20 % | 14 | 24 | 35 / 40 | 1 |
| `/en/terms` | 4,615 | 5.5 | 2,630 | 2,651 | 39 % | 8 | 18 | 25 / 29 | 0 |
| `/en/design-system` | 56,886 | 67.4 | 32,807 | 54,923 | 3 % | 8 | 18 | 105 / 110 | 4 |

How to read the first-screen numbers: on the phone, 8 of every first-screen count belong to the shell, so the page itself offers between 0 (notices, credits, terms) and 9 (corporate about) choices before scrolling. On the corporate pages the desktop adds the corporate row of 10 sections plus "Passenger site" on top of the shell. That is why the article page shows **35 choices on the desktop's first screen** while its content is one paragraph.

Short pages are mostly footer: on 7 pages the 1,818 px phone footer is 32 % or more of the page (careers 44 %, help/baggage 41 %, notices 40 %, terms 39 %, the news article 37 %, help/contact 34 %, corporate contact 32 %).

---

## 2. Navigation: how a passenger reaches these pages

### 2.1 The menus and lists that lead here

| Menu or list | Where | What it lists for my area |
|---|---|---|
| Desktop main navigation (plain links, nothing opens) | Header, 1,168 px and wider (English) | "Plan your journey" → `/guides`, "Help" → `/help`. Nothing else in my area. |
| Desktop utility bar | Top band, 12 px text | "Assistance" → `/accessibility`, "Corporate site ↗" → `/corporate`, concept banner → `/about-this-prototype`. |
| Alert strip | Every page | "Details ›" → `/notices#demo-critical-alert`. |
| Phone Menu sheet (`shots/menu-phone.jpg`) | Bottom bar "Menu" | Explore: Plan your journey (y = 298), Help (522), Assistance (578). More: Travel notices (803, at the bottom edge), Corporate site (**947, needs a scroll**), About this prototype (**995, needs a scroll**). |
| Search palette quick links | Bottom bar "Search" / desktop magnifier | Travel notices, Assistance. |
| Footer (every page) | End of page; 1,818 px on the phone | Passengers: Plan your journey, Travel notices, Assistance and accessibility, Help centre. Company: Corporate, Leadership, The network. Transparency and legal: About this prototype, Privacy, Terms, Accessibility statement, Photo credits, Design system. |
| Corporate sub-navigation (`shots/corporate-sections-open-phone.jpg`) | Top of every corporate page, inside the content; scrolls away | Phone (97 px): "Corporate", "‹ Passenger site", and a "Sections: <current>" disclosure that opens to 545 px with 10 items. Desktop (44 px): one row of Overview + 9 sections, and "‹ Passenger site". |
| "On this page" jump chips (scroll away) | about-this-prototype 7, corporate/about 8, accessibility 6, privacy 6, leadership 3, guide pages 3, media centre 2 | Anchors within the page. |
| Phone back link / desktop breadcrumb | Top of every page | "‹ Home", "‹ Help", "‹ Plan your journey", "‹ Corporate", "‹ Media centre". |
| "Other help topics" | Foot of every help topic page (546 px) | The other 10 topics. |
| "Related guides" | Foot of every guide (1,788 px) | 3 guide cards and "Visit the help centre". |
| Guides scope chips | `/guides` | All guides, Domestic flights, International flights, Sabah and Sarawak rules (filters). |

### 2.2 Paths from the home page

No airport chosen. "Choices" = distinct choices on screen at each step. Home first screen = 21 choices on the phone and 28 on the desktop (auditor 1). Phone Menu sheet = 28 controls, 13 of them visible before scrolling the sheet.

| Destination | Phone (390) | Desktop (1440) | Other entry points (inbound links counted over 153 English pages) | Finding it |
|---|---|---|---|---|
| `/en/help` | Menu → Help: **2 taps** (21 → 28) | Navigation "Help": **1 click** (28) | Footer "Help centre"; main-content links on 25 pages (all 11 guides, all 11 help topics, accessibility, corporate contact, guides hub) | Easy. |
| `/en/help/<topic>` | Menu → Help → scroll to "Browse by topic" (y = 1,632; topics run to y = 4,395) → topic: **3 taps + 2 to 5 screens of scrolling** (21 → 28 → 12). Six topics are also one of the 6 "Common questions" at y = 897 to 1,281. | Help → scroll to y = 1,258 to 1,956 → topic: **2 clicks + 1 to 2 screens** | Almost only the help hub and the sibling topic pages. Exceptions: `/help/terminals` from the home page; `/help/flights` from 6 transit pages; `/help/scams` from `/kul/transport`; feedback and lost property from `/guides/baggage` | **Hard on the phone.** No menu names a topic. |
| `/en/guides` | Menu → Plan your journey: **2 taps** | Navigation "Plan your journey": **1 click** | Footer; breadcrumbs of the 11 guides | Easy, but the label does not say "guides". |
| `/en/guides/departing` | Menu → Plan your journey → scroll to y = 1,619 → card: **3 taps + 1 to 2 screens** | 2 clicks + 1 scroll (card at y = 1,198) | **Only `/guides` and 5 other guides.** No link from the home page, from any airport page, or from Help | **Hard. The top task of this area is hidden.** |
| `/en/guides/security` | 3 taps + 3 screens (card at y = 2,582) | 2 clicks + 1 scroll (y = 1,712) | 7 guides; `/help/baggage` "Security screening guide" | Hard. |
| `/en/notices` | Alert strip "Details": **1 tap** (lands on the demo-alert anchor, not the list); or Menu → Travel notices: 2 taps; or Search → Travel notices: 2 | Alert "Details": 1 click; not in the navigation | Footer, phone menu, palette; main-content links on 47 pages (home and every airport overview) | Easy, but the 1-tap route lands on the example, not the notices. |
| `/en/corporate` | Menu → **scroll the sheet** → Corporate site: **2 taps + scroll** | Utility bar "Corporate site ↗" (12 px): 1 click | Footer "Corporate" | Medium on the phone; small target on the desktop. |
| `/en/corporate/<section>` | Menu → scroll → Corporate site → "Sections" → section: **4 taps + scroll** (21 → 28 → 11 → 10); or scroll the overview 4 to 6.5 screens to "Explore the company" | Corporate site → row item: 2 clicks (27 choices) | Leadership and The network: also in the footer. **The other 7 sections: only inside the corporate area** | **Hard.** |
| `/en/corporate/news/<slug>` | 4 taps to Media centre, then scroll past 2,354 px of statistics to the news list (y = 3,243 to 9,405) → article: **5 taps + up to 10 screens** | 3 clicks | Overview "Latest news" (3 items, y = 6,006 to 6,486) | Hard. |
| `/en/about-this-prototype` | Concept banner: **1 tap** | Banner: 1 click | Footer (twice); main-content links on 82 pages | Easy (the most-linked page in my area). |
| `/en/accessibility` | Menu → Assistance: 2 taps; Search → Assistance: 2 | Utility "Assistance": 1 click | Footer (twice, under two names); 4 content links | Easy. |
| `/en/privacy` | Footer only: 1 tap after scrolling to the end | Footer: 1 click | 5 content links (about-this-prototype, concierge, governance, help/privacy, terms) | Footer-only is normal for privacy. |
| `/en/terms` | Footer only | Footer only | 1 content link (about-this-prototype) | Normal. |
| `/en/credits` | Footer only ("Photo credits") | Footer only | None. The hero credit lines are not links | Normal for credits, but it should be linked from the credit it replaces (section 9). |
| `/en/design-system` | Footer only, on all 153 pages | Footer only | None; `noindex`, `robots.txt` Disallow, not in the sitemap | Should not be offered to passengers (section 8). |

### 2.3 The same destination or content in many places

| Content | Places in my area (plus shell) | Verdict |
|---|---|---|
| Contact channels (group line, email, KLIA T1 line, live chat, app, feedback site) | Help hero (2), help "Contact Malaysia Airports" (5), `/help/contact` (5), `/corporate/contact` (6), `/corporate/business` (3), `/accessibility` (4 + 2 in the statement), footer (2), phone menu (1); the group-line note is in the HTML of 45 pages | **One contact page** (merge `/help/contact` and `/corporate/contact`); everywhere else a single "Contact" link. Keep the footer's 2 contacts and the menu's Call row. |
| Assistance and accessibility | `/accessibility`, `/help/accessibility` (2 questions), `/guides/reduced-mobility`, `/guides/neurodivergent`, `/guides/older-travellers`, the security guide's checkpoint steps | `/accessibility` becomes the one passenger "Assistance" page that links the 3 guides; the help topic folds into it. |
| Scams | `/help/scams`, help hub "Scam alert" card, business "Beware of fake vendor registration requests", careers "Apply safely", governance "Scam alerts" card | Keep the topic and the one warning on business (where a supplier would be). Remove the hub card and the governance card; shorten careers to one line. |
| Privacy | `/privacy`, `/help/privacy` (3 questions), governance "Privacy notice" card, footer | One page (`/privacy`); fold the help topic into it; governance keeps one link. |
| About this prototype | `/about-this-prototype`, `/help/about-this-site` (1 question), concept banner, footer card, footer column, the corporate disclaimer card on every corporate page, the notice "Flight information on this site is simulated", 82 content links | One page and one banner. Remove the help topic, the corporate cards and the notice. |
| Traffic figures (104.4 m, 63.3 m, 153.3 m) | Corporate overview "In numbers", `/corporate/network` "How busy", media centre "Traffic statistics", news article "strong-2025-passenger-growth" | Keep on the network page and in the media centre; remove from the overview. |
| Vision and brand promise | Corporate overview, `/corporate/about` | `/corporate/about` only. |
| The two leaders | Corporate overview, `/corporate/about`, `/corporate/leadership` | `/corporate/leadership` only; the others link. |
| Label legend (Official, Estimated, Suggestion, Demonstration data) | Help hub, every help topic, guides hub, every guide, notices, accessibility; "The four labels" on about-this-prototype; the design system | One definition on about-this-prototype; elsewhere a quiet "What the labels mean" link. |
| News | Media centre (14), overview "Latest news" (3), sustainability "News" (3), article "More news" (3), about "History" milestones (4 of them are news items), network "Building the network" (1) | Media centre is the list; others link to it. |
| Display settings | `/accessibility` "Settings for this site", desktop utility "Display settings" panel, phone menu (8 controls), design-system hero | Keep the page panel and the utility panel; remove the inline toggles from the phone menu (auditor 1, S10). |

---

## 3. Help

### 3.1 `/en/help`: 11,081 px on the phone (13.1 screens), 5,473 px on the desktop

Screenshots: `shots/en_help-phone.jpg`, `shots/en_help-desktop.jpg`, `view/en_help-phone-sheet.jpg`.

First screen at 390: alert, banner, header, "‹ Home", h1 "Help centre", 3-line lead, the "Call Malaysia Airports" card with 2 numbers and "All contacts", and the top edge of the search field behind the bottom bar. No topic is visible. Desktop: the same plus the full search field and the first 2 common questions.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| HC1 | Hero | "‹ Home", h1 "Help centre", "Answers to common questions, official contacts, and who to ask when something goes wrong." | 262 | yes | — | 1 | **Keep, shorten** the lead to one line. Drop the "‹ Home" back link on the phone (the logo and the bottom bar both go home). |
| HC2 | "Call Malaysia Airports" card | +60 3 8777 0000 (group line), +60 3 8777 7000 (KLIA Terminal 1 and corporate office), "All contacts" | 250 | yes | HC9, `/help/contact`, `/corporate/contact`, `/accessibility`, footer, phone menu | 3 | **Shorten** to one "Call Malaysia Airports" row with the group line. The second number belongs on the contact page. |
| HC3 | Search help | Field ("Delay, lost item, wheelchair, arrival card") | 82 | phone: only its top edge, behind the bottom bar | Site search (bottom bar, palette) | 1 | **Keep and move** directly under the h1 so it is fully on the first screen. |
| HC4 | Common questions | 6 questions linking to answers on topic pages (refund for a 5-hour delay, bag did not arrive, lost at KLIA, wheelchair, walk between T1 and T2, MDAC fee) | 516 | no (starts at y = 844, the fold) | 3 of the 6 again in HC7 | 6 | **Keep.** These are the best at-a-glance answers on the page. |
| HC5 | Scam alert card | "Know the common tricks before you travel …" → `/help/scams` | 176 | no | Topic tile "Scam alerts" (HC6), plus 4 scam blocks on corporate pages | 1 | **Remove** (it duplicates the topic tile). |
| HC6 | Browse by topic | 11 tiles (icon, title, "N questions", one line), 262 px each, one column on the phone | 2,923 | no (y = 1,632) | "Other help topics" on every topic page; the Contact, About this prototype and Privacy tiles duplicate HC9, `/about-this-prototype` and `/privacy` | 11 | **Move to the top and shorten.** Make it the first thing under the search: compact equal rows (title and one line, about 64 px each). **Remove** the "About this prototype" and "Privacy and your data" tiles (footer pages, not passenger problems). Fold "Contact" into HC2. That leaves 8 or 9 topics in about 600 px. |
| HC7 | Who handles what | 7 rows "If … → contact … · Read the answer [Estimated / Official]" | 963 | no | The same 7 answers on the topic pages; 3 also in HC4 | 7 | **Remove from the hub.** The rows already appear on each topic page (for example `/help/baggage`). |
| HC8 | If it is not resolved | 3 numbered steps; 2 embedded answers; 2 "sources" disclosures | 1,458 | no | `/help/feedback` (the same 2 answers) | 2 (+5 behind taps) | **Move** to `/help/feedback`. |
| HC9 | Contact Malaysia Airports (`#contacts`) | "Official channels from the content we hold. This prototype cannot answer for the airport." 5 channel cards with "N sources" | 1,345 | no | `/help/contact` (identical), `/corporate/contact`, `/accessibility`, footer | 6 (+7) | **Remove from the hub.** "All contacts" in HC2 goes to the one contact page. |
| HC10 | Official pages | 5 external links [Official] (feedback site, KLIA T1 help, scam alert, lost and found, privacy notice) | 256 | no | Each belongs to one topic | 5 | **Move** each link into its topic; remove the block. |
| HC11 | How to read this guidance | 4 label definitions | 405 | no | On about 25 pages; about-this-prototype "The four labels" | 0 | **Remove.** Replace with one "What the labels mean" link where labels appear. |
| | Footer, bottom bar | | 1,818 / 59 | bar yes | | 21 / 5 | Auditor 1. |

Effect of the verdicts: the hub drops from 9,117 px of content to roughly 2,000 px (search, 9 topics, 6 common questions, one call row), and every topic is visible within the first 2 screens.

### 3.2 Help topic template: `/en/help/baggage` (4,438 px; 2,306 desktop) and `/en/help/contact` (5,338 px; 2,576 desktop)

Screenshots: `shots/en_help_baggage-*.jpg`, `shots/en_help_contact-*.jpg`, `view/en_help_baggage-phone-sheet.jpg`, `view/en_help_contact-phone-sheet.jpg`.

There are 11 topics with 28 questions in all. Six topics have only 1 or 2 questions (contact 1, about-this-site 1, terminals 2, accessibility 2, parking-transport 2, feedback 2), yet each gets a full page with the same 1,243 px of closing furniture (T5 to T7).

**`/en/help/baggage`** (main content 2,474 px)

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| T1 | Hero | "‹ Help", eyebrow "Help centre", h1 "Baggage", "Delayed, damaged or missing bags." | 263 | yes | — | 1 | **Keep**; drop the eyebrow (it repeats the back link). |
| T2 | Who handles what | 2 rows: bag did not arrive → Your airline [Estimated]; lost in the terminal → Malaysia Airports Lost & Found [Official] | 393 | yes | T3 ("My checked bag did not arrive" is both a row and a question); help hub HC7 | 2 | **Shorten**: fold "who to contact" into each answer and remove the block. |
| T3 | Questions and answers | 3 accordions: cabin liquids, power banks, bag did not arrive | 391 | partly | Liquids and power banks are the security guide's two main sections | 3 | **Keep** (the substance of the page). |
| T4 | Related pages | Baggage guide, Security screening guide | 184 | no | — | 2 | **Keep** as one line. |
| T5 | How to read this guidance | 4 definitions | 525 | no | Everywhere | 0 | **Remove** (link instead). |
| T6 | Still need help? | Dark card "Contact Malaysia Airports, or ask your airline …" → `/help#contacts` | 172 | no | Footer contacts, Help menu | 1 | **Remove**, or one text line. |
| T7 | Other help topics | 10 links with icons | 546 | no | Help hub tiles | 10 | **Collapse** behind "All help topics" (the back link and the proposed Help menu already list them). |

**`/en/help/contact`** (main content 3,375 px)

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| C1 | Hero | h1 "Contact Malaysia Airports", "Official phone, email and chat." | 300 | yes | — | 1 | **Keep.** |
| C2 | Channels | h2 "Contact Malaysia Airports" (repeats the h1), "Official channels from the content we hold. This prototype cannot answer for the airport.", 5 cards: group line, email, KLIA T1 line, live chat, MYairports app; 3 say "Hours and scope not published"; each has an "N sources" disclosure | 1,407 | yes (first card) | Help hub HC9 (identical), `/corporate/contact` (6), `/accessibility`, footer | 6 (+7) | **Keep: this becomes the site's one contact page.** Remove the repeated h2 and the 3 "Hours and scope not published" lines; add the corporate office address and the feedback site from `/corporate/contact`. |
| C3 | Questions and answers | 1 question "How do I contact Malaysia Airports?" | 241 | no | Its answer repeats C2 | 1 | **Remove.** |
| C4 | Official pages | Feedback site, KLIA T1 help | 184 | no | `/corporate/contact` lists the feedback site as a channel | 2 | **Move** into C2 as channels. |
| C5 | How to read this guidance | | 525 | no | | 0 | **Remove.** |
| C6 | Still need help? | "Official contacts →" to `/help#contacts` | 172 | no | **Circular**: on the contact page it links to a copy of the same contacts | 1 | **Remove.** |
| C7 | Other help topics | 10 links | 546 | no | | 10 | **Collapse.** |

---

## 4. Guides ("Plan your journey")

### 4.1 `/en/guides`: 9,867 px (11.7 screens), 5,359 px desktop

Screenshots: `shots/en_guides-*.jpg`, `view/en_guides-phone-sheet.jpg`.

First screen at 390: a photo hero with slow motion and a Pause button, h1 "Plan your journey", a 5-line lead, the credit "Photo: Eugene Ormandy, CC0 1.0", and 2.5 scope chips. No guide is visible; the first card starts at y = 860.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| G1 | Hero | Moving photo, Pause, "‹ Home", h1, "Clear steps for every part of the trip, from packing to the arrival hall. Each step says whether it is official, our estimate or a suggestion, and where it comes from.", photo credit | 407 | yes | — | 2 | **Shorten.** A still band or no photo (removes a Pause control), a one-line lead, and the credit moved to `/credits` (CC0 needs no attribution). |
| G2 | Scope chips | All guides, Domestic flights, International flights, Sabah and Sarawak rules, "11 guides" | 104 (+ spacing) | yes (2.5 chips) | — | 4 | **Remove.** Eleven guides are easy to scan once the tiles are compact. |
| G3 | Before you fly | 5 cards: first time, departing, check-in, security, baggage. 3 have photos, 2 dark placeholders with an icon; each about 480 px | 2,551 | heading only | — | 5 | **Shorten** into compact equal tiles without media on the phone (title, "N steps", one line; about 110 px). |
| G4 | Borders and arriving | 2 cards: immigration and customs, arriving | 1,132 | no | — | 2 | Same as G3. |
| G5 | Travelling with extra needs | 4 dark placeholder cards: families, reduced mobility, hidden disabilities, older travellers | 2,230 | no | `/accessibility` covers assistance and hidden disabilities | 4 | Same as G3; `/accessibility` links here. |
| G6 | Changing planes at KLIA? | Promo card → `/kul/transit` | 307 | no | The transit planner is otherwise hard to find (auditor 1) | 1 | **Keep as a 12th guide tile** ("Changing planes"). |
| G7 | Your own timeline | Promo card → `/journey` | 306 | no | Bottom-bar "Journey", header icon | 1 | **Remove.** |
| G8 | Something gone wrong? | Promo card → `/help` | 314 | no | Navigation "Help" | 1 | **Remove.** |
| G9 | How to read this guidance | 4 definitions | 449 | no | | 0 | **Remove.** The hub shows no labels. |

Effect: from 7,904 px of content to about 1,900 px; all 12 guides fit on about 2 phone screens. Rename the page and the navigation item to **"Travel guides"** (Malay e.g. "Panduan perjalanan") to end the clash with "My journey" / "Journey" ("Perjalanan" in Malay).

### 4.2 `/en/guides/departing`: 11,363 px (13.5 screens), 6,146 px desktop

Screenshots: `shots/en_guides_departing-*.jpg`, `view/en_guides_departing-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| D1 | Hero | Photo, "‹ Plan your journey", eyebrow "Guide", h1 "Departing: from your door to the gate", lead, "6 steps", "Checked 16 November 2026", credit "Photo: Descon7, CC BY-SA 3.0" | 431 | yes | — | 1 | **Shorten.** No photo on the phone (or a thin band); remove "6 steps" and the eyebrow; move "Checked …" to the sources line at the end; credit to `/credits`. |
| D2 | On this page | 3 chips: Before you leave home, At the airport, At specific airports | 128 | yes | The section headings directly below | 3 | **Remove** (3 sections do not need a jump list). |
| D3 | Before you leave home | 3 steps (check your terminal [Official], plan when to arrive [Estimated], check in online [Suggestion]), each with "N sources" | 857 | partly | — | 2 (+4) | **Keep.** |
| D4 | At the airport | 3 steps (KLIA T1 check-in on Level 5, know where your gate is, be at the gate before boarding) and "Open the Terminal 1 map" | 934 | no | — | 3 (+4) | **Keep.** |
| D5 | At specific airports | 11 note cards, **394 px each** (equal height in one column): KLIA 7 (long-term parking, Level 5, Malaysia Airlines rows, C gates, G and H gates, A and B gates, passport control for citizens), Penang 2 (parking, Cathay Pacific times), Kota Kinabalu 1, Kuching 1 | **4,530** | no | "Check-in is on Level 5" repeats D4 step 1; the three gate notes repeat D4 step 2; the parking notes belong to `/kul/parking` and `/pen/parking` | 3 (+19) | **Merge** the 4 KLIA notes that repeat D4 into those two steps, keeping any extra detail (for example the bus when the Aerotrain is closed). **Move** the 2 parking notes to the parking pages. **Collapse** what is left by airport ("At KLIA", "At Penang", "At Kota Kinabalu", "At Kuching": 5 notes), closed by default (about 300 px). Do not apply equal heights to one-column lists. |
| D6 | Where this guide comes from | "Every source cited in this guide, with the date we retrieved it." "3 sources" | 202 | no | The 18 per-step "N sources" disclosures | 1 (+2) | **Keep** as the single sources line at the end, with the "Checked" date. |
| D7 | Related guides | 3 cards (check-in, security, baggage; dark placeholders, about 480 px each) and "Need something else? Visit the help centre" | 1,788 | no | Guides hub; navigation "Help" | 4 | **Shorten** to 3 text links (about 180 px); remove the help card. |
| D8 | How to read this guidance | | 449 | no | | 0 | **Remove** (link instead). |

Small print on this page: 21 label badges, 18 "N sources" disclosures, 1 photo credit, 1 "Checked" date, 4 legend items. **Verdict**: keep each step's label (round-14 rule: provenance tags stay); move the per-step "N sources" disclosures into the one sources list at the end (D6), each source tagged with its step number.

Effect: from 9,399 px of content to about 3,000.

### 4.3 `/en/guides/security`: 7,909 px (9.4 screens), 4,528 px desktop

Screenshots: `shots/en_guides_security-*.jpg`, `view/en_guides_security-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| S1 | Hero (no photo) | "‹ Plan your journey", "Guide", h1 "Security screening", lead, "9 steps", "Checked 17 November 2026", "Applies to: International flights" | 428 | yes | — | 1 | **Keep, shorten** (as D1). |
| S2 | On this page | 3 chips | 128 | yes | Section headings | 3 | **Remove.** |
| S3 | Liquids, aerosols and gels | 4 steps, each [Official] + "Applies to: International flights" + sources | 1,235 | partly | `/help/baggage` liquids question | 2 (+5) | **Keep; shorten**: "Applies to: International flights" appears **5 times** (hero + 4 steps); say it once under the section heading. |
| S4 | Power banks | 2 steps [Official] | 811 | no | `/help/baggage` power-bank question | 1 (+3) | **Keep.** |
| S5 | At the checkpoint | 3 steps; "About the Butterfly Effect" | 904 | no | `/accessibility` hidden disabilities; `/guides/neurodivergent` | 2 (+4) | **Keep.** |
| S6 | Where this guide comes from | "5 sources" | 202 | no | 10 per-step disclosures | 1 (+1) | **Keep** (as D6). |
| S7 | Related guides | 3 cards + help card | 1,788 | no | | 4 | **Shorten** to 3 links. |
| S8 | How to read this guidance | | 449 | no | | 0 | **Remove.** |

---

## 5. `/en/notices`: 4,538 px (5.4 screens), 2,507 px desktop

Screenshots: `shots/en_notices-*.jpg`, `view/en_notices-phone-sheet.jpg`.

First screen at 390: h1, lead, the "Notice status" counts card, and the top half of the demo critical-alert example. **Not one real notice is visible.** The only choice in the content is "‹ Home".

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| NO1 | Hero | "‹ Home", h1 "Travel notices", "Advisories and operational notices from our sourced content, each with its source." | 257 | yes | — | 1 | **Keep, shorten** the lead. |
| NO2 | Notice status | "4 In effect now · 1 Coming up · 1 Ended" | 128 | yes | The list below | 0 | **Remove.** |
| NO3 | Example of a critical alert [Demo] | "Alert · Whole network · Demo", "This concept shows how Malaysia Airports could announce a critical disruption on every page. Nothing is disrupted: this is a demonstration, not a real alert. Real alerts would come from Malaysia Airports' operations team." "This example is shown at the top of every page to demonstrate the alert strip. It is not a real notice, so it is not listed or counted below." | 392 | yes | The alert strip on every page (which links here) | 0 | **Shorten** to 2 lines, keeping the Demo label (round 14 keeps the example on this page). Place it **after** the real notices. |
| NO4 | Filters | Airport select (All airports, whole network, KLIA, Penang, Kota Kinabalu, Kuching), Severity chips (Information, Advisory) | 192 | no | — | 3 | **Remove** while there are 10 notices or fewer (there are 6); show it automatically above 10. |
| NO5 | Notices list | 6 disclosures (category · place, title, validity, state): Sabah immigration, Sarawak ID, Penang expansion, "Flight information on this site is simulated" [Demo], KLIA Ekspres fare from 1 January 2027, Aerotrain night closure (Ended) | 995 | no | Home band notice; 47 pages link here | 6 (+14) | **Keep and move up** directly under the h1. **Remove** "Flight information on this site is simulated" (a site disclaimer, not a travel notice; the flight board keeps its own Demo label). Put the Ended notice under a closed "Past notices". |
| NO6 | How to read this guidance | 4 definitions | 449 | no | | 0 | **Remove.** |

---

## 6. Corporate

### 6.0 What every corporate page shares

| Block | H 390 / 1440 | What it is | Verdict |
|---|---:|---|---|
| Corporate sub-navigation | 97 / 44 (545 when "Sections" is open on the phone) | Phone: "Corporate", "‹ Passenger site", "Sections: <current>" disclosure with 10 items. Desktop: one row of 10 and "‹ Passenger site". Not sticky. | **Keep** (it is the Apple-style local nav). Make it **sticky** under the header. On the phone, consider showing the 10 sections as a horizontal scroller instead of a disclosure, so they are visible without a tap. |
| "An independent concept, not the official corporate website" card | 320 / about 240 | "This corporate section belongs to a concept prototype. Figures come from public sources, each shown with its date and source. For anything you rely on, use the official corporate website." + 2 links. On all 10 corporate pages and all 14 news articles. | **Remove.** It is the third disclaimer on the page (concept banner, footer card). Keep "Malaysia Airports corporate website ↗" as one link at the end of the corporate sub-navigation. |
| Eyebrow "Malaysia Airports corporate" above each h1 | about 20 | Repeats the sub-navigation | **Remove.** |

### 6.1 `/en/corporate` overview: 9,197 px (10.9 screens), 5,058 px desktop

Screenshots: `shots/en_corporate-*.jpg`, `view/en_corporate-phone-sheet.jpg`.

First screen at 390: the sub-navigation, then a moving-photo hero with Pause, h1 "The company that runs Malaysia's airports", a 4-line lead and a credit. The 9 sections are inside the closed "Sections" disclosure; the tiles that list them start at y = 3,422.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| CO1 | Hero | Moving photo, Pause, "‹ Home", h1, "How the network is owned and run, who leads it, and how to work with it. Every figure here carries its source and the date it applies to.", credit "Photo: Yu Chu Chin, CC BY-SA 4.0" | 550 | yes | — | 2 | **Shorten.** A still image (no Pause), one-line lead, credit to `/credits`. |
| CO2 | In numbers | 4 stat cards: 39 airports; 104.4 million passengers in 2025; 63.3 million at KLIA; 153.3 million across the group. Each [Official] + "As of 20 January 2026" + "N sources" | about 1,250 | heading only | `/corporate/network` "How the network is organised" (39) and "How busy" (the same 3 cards); media centre statistics | 0 (+8) | **Remove from the overview** (keep on the network page), or shorten to one row of 3 figures with one source line. |
| CO3 | Vision and Brand promise | Two large quotes, each [Official] + date + sources | about 840 | no | `/corporate/about` "Vision and brand promise" | 0 (+6) | **Remove** (it stays on About). |
| CO4 | Who leads Malaysia Airports | 2 leaders + "The Board and the management team" | 534 | no | `/corporate/about` Leadership; `/corporate/leadership` | 3 | **Remove** (the Leadership tile in CO5 leads there). |
| CO5 | Explore the company | 9 tiles (icon, title, one line, arrow), 246 px each: About, Leadership, Our airports, Business with us, Sustainability, Careers, Media centre, Governance, Contact | 2,396 | no (**y = 3,422**) | The "Sections" disclosure at the top | 9 | **Move directly under the hero and shorten** to compact equal tiles (2 columns, about 80 px each), so all 9 fit on one phone screen. This is the at-a-glance directory the owner is asking for. |
| CO6 | Latest news | 3 cards + "All news and statistics" | 959 | no | Media centre | 4 | **Shorten** to 3 headline rows (date and title), about 350 px. |
| CO7 | Travelling? | "Flights, terminal maps, transport and help are on the passenger site. Go to the passenger site" | 282 | no | Sub-navigation "Passenger site"; logo | 1 | **Remove.** |
| CO8 | Disclaimer card | Section 6.0 | 320 | no | | 2 | **Remove.** |

Effect: from 7,233 px of content to about 1,800; the sections become the second thing on the page instead of the fourth screen.

### 6.2 `/en/corporate/about`: 10,349 px phone, **10,945 px desktop**

Screenshots: `shots/en_corporate_about-*.jpg`, `view/en_corporate_about-phone-sheet.jpg`, `view/en_corporate_about-desktop-sheet.jpg`.

| # | Block | What it says / does | H 390 (1440) | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| AB1 | Hero | Photo, "‹ Corporate", eyebrow, h1 "About Malaysia Airports", lead, credit | about 450 | yes | — | 1 | **Shorten** (as CO1). |
| AB2 | Jump chips | 8: History, What we do, Ownership, Leadership, Vision and brand, Group companies, Operating Agreements, Recognition | about 200 | yes (5 visible) | — | 8 | **Shorten** to 5 after the cuts below, and make it sticky. |
| AB3 | History and milestones | Phone: 4 milestones of 2026 + "Show 13 earlier milestones, 1992 to 2025". Desktop: all 17 expanded. "Before 1992" box → official site | 1,336 (2,961) | no | 4 of the milestones are media-centre articles | 5 (+12) | **Keep the phone pattern on the desktop too** (latest 4, rest collapsed). Remove the "Before 1992" box. |
| AB4 | What Malaysia Airports does | 2 facts (what it runs; core business) [Official] + date + source | 941 (633) | no | `/corporate/network` | 2 (+11) | **Keep, shorten.** |
| AB5 | Ownership after the 2025 privatisation | 8 fact rows (owner; consortium members; planned stakes in 2024; holdings before; offer price; shares held; last trading day; delisting), all [Estimated] + date + sources | 2,136 (1,402) | no | Media-centre article "Malaysia Airports leaves Bursa Malaysia"; governance "Ownership and board" | 4 (+28) | **Shorten** to 3 rows (owner, consortium, delisted on 25 February 2025) and collapse the other 5 behind "Privatisation details". |
| AB6 | Leadership | 2 portraits with biography toggles, a paragraph, "Meet the Board and the management team" | 907 (775) | no | Overview CO4; `/corporate/leadership` | 3 | **Remove**; keep one link. |
| AB7 | Vision and brand promise | Vision, Brand promise, Core values, "Our brand on the official site ↗" | 1,017 (697) | no | Overview CO3 | 3 (+6) | **Keep here** (its only home after CO3 is removed). |
| AB8 | Group companies | Phone: "Show the 5 group companies". Desktop: expanded table | 305 (920) | no | — | 2 (+2) | **Collapsed on both.** |
| AB9 | Operating Agreements with the Government | Phone: "Show the 5 agreement details". Desktop: expanded | 304 (975) | no | Governance card links here | 2 (+2) | **Collapsed on both.** |
| AB10 | Recognition | Phone: "Show the 4 awards and ratings". Desktop: expanded | 329 (908) | no | Media-centre articles (Skytrax, ASQ) | 2 (+5) | **Collapsed on both.** |
| AB11 | Disclaimer card | | 320 | no | | 3 | **Remove.** |

Small print: 17 label badges, 19 "sources" disclosures, 13 dates. 103 choices sit behind taps on the phone.

### 6.3 `/en/corporate/business`: 7,224 px (8.6 screens), 3,848 px desktop

Screenshots: `shots/en_corporate_business-*.jpg`, `view/en_corporate_business-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| BU1 | Hero | Photo, "‹ Corporate", h1 "Business with Malaysia Airports", "Where to start if you want to supply, lease space, advertise, fly or invest. We show a channel only where we could verify it.", credit | about 450 | yes | — | 1 | **Shorten.** |
| BU2 | "Beware of fake vendor registration requests" | Scam warning + "Scam alert on the corporate website ↗" [Official] + 1 source | about 230 | partly | `/help/scams` vendor question; governance scam card; careers | 1 (+1) | **Keep** (this is where a supplier looks), shorten to 2 lines. |
| BU3 | 7 business areas | Procurement and tenders; Retail, dining and commercial space; Advertising; Airlines and route development; Cargo and logistics; KLIA Aeropolis; Airport consultancy. Each: "What is published" + "**Dedicated channel: Not published**" | about 2,870 | no | `/corporate/about` (group companies); news (Aeropolis) | 0 (+16) | **Shorten** to equal tiles with title and one line. **Remove** the 7 "Dedicated channel: Not published" rows and the 2 "Nothing further is published that we could verify" entries (about 1,000 px that say nothing a visitor can use). |
| BU4 | Start a conversation | Website, email and phone cards [Official] + dates + sources; Suggestion "Before you share documents or pay anything, check the request against the official website." | 1,100 | no | `/corporate/contact`, `/help/contact` | 5 (+6) | **Shorten** to one line and a link to the contact page. |
| BU5 | Disclaimer card | | 320 | no | | 2 | **Remove.** |

### 6.4 `/en/corporate/careers`: 4,151 px (4.9 screens), 2,147 px desktop

Screenshots: `shots/en_corporate_careers-*.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| CA1 | Hero (no photo) | "‹ Corporate", eyebrow, h1 "Careers", "Jobs at Malaysia Airports are advertised and applied for on its official careers portal." | about 390 | yes | — | 1 | **Keep.** |
| CA2 | The careers portal | Dark card: "Search openings and apply there. This prototype does not take applications." "Open the careers portal ↗" [Official] + 2 sources | about 650 | partly | — | 1 (+2) | **Keep** (the page's one action). |
| CA3 | Leadership | "The portal also introduces the company's leaders. Our Leaders on the careers portal ↗" | about 180 | no | `/corporate/leadership` | 1 (+1) | **Remove.** |
| CA4 | Graduate programmes, internships and scholarships | "Not published. The official website has the current information. Open the official site ↗" | 278 | no | — | 1 | **Remove** (no information), or one line in CA2. |
| CA5 | Apply safely [Suggestion] | "Apply only through the official portal. Be wary of anyone who asks for a fee …", "Scam alert ↗" [Official] + 1 source | 397 | no | Scams (5 places) | 2 (+1) | **Shorten** to one line under CA2. |
| CA6 | Disclaimer card | | 320 | no | | 2 | **Remove.** |

### 6.5 `/en/corporate/contact`: 5,767 px (6.8 screens), 3,035 px desktop

Screenshots: `shots/en_corporate_contact-*.jpg`, `view/en_corporate_contact-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| CC1 | Hero | h1 "Contact Malaysia Airports", "Only channels we could source. For flight times, bookings and baggage, contact your airline first." | about 330 | yes | `/help/contact` has the same h1 | 1 | **Merge** with `/help/contact` into one contact page. |
| CC2 | Channels | 6 cards: group line, email, KLIA T1 and corporate office line, live chat, feedback website, contact page; each [Official] + date + sources | 1,539 | heading and first card | `/help/contact` (5 of the 6), help hub, accessibility, business, footer | 8 (+9) | **Merge** (as above). |
| CC3 | Corporate office | Address, "From a reference work, not an official page. Check the official contact page before you send anything." [Estimated] | 463 | no | — | 1 (+1) | **Keep** (on the merged page). |
| CC4 | Other enquiries | Media enquiries ("A media contact is not published here … Not published"); Investors ("privately held since February 2025 … Ownership →"); Help with a journey ("→ help centre") | 1,008 | no | Help in the navigation; ownership on About | 3 | **Remove** the media box and the help card; keep Investors as one line. |
| CC5 | Disclaimer card | | 320 | no | | 2 | **Remove.** |

### 6.6 `/en/corporate/governance`: 7,309 px (8.7 screens), 3,729 px desktop; 77 distinct choices on the phone

Screenshots: `shots/en_corporate_governance-*.jpg`, `view/en_corporate_governance-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| GO1 | Hero (no photo) | "‹ Corporate", h1 "Governance", "How the company is owned and overseen, and where to raise a concern." | about 380 | yes | — | 1 | **Keep.** |
| GO2 | 6 cards | Ownership and board (→ About, Leadership); Operating Agreements (→ About); Privacy notice (PDF ↗, "How this prototype handles data" → `/privacy`); Whistleblowing (3 links ↗, "this prototype cannot take a report"); Anti-bribery and integrity (2 ↗); Scam alerts (2 ↗) | about 2,200 | first card | Privacy (3 places); scams (5 places); ownership (About) | 17 (+6) | **Keep** Whistleblowing and Anti-bribery (only here). Turn Ownership and Agreements into one-line links. **Remove** the Privacy and Scam cards (one link each in the footer and help). |
| GO3 | Annual reports and statements | 10 years (2014 to 2023), up to 5 PDFs each: **38 external links** | 2,020 | no | — | 38 | **Collapse**: show 2023, put 2014 to 2022 behind "Earlier years". |
| GO4 | Company details | "Company registration number (old format) 487092-W", [Estimated], as of 1999 | 414 | no | — | 1 | **Remove** (trivia), or one line on About. |
| GO5 | Disclaimer card | | 320 | no | | 2 | **Remove.** |

### 6.7 `/en/corporate/leadership`: 12,428 px (14.7 screens), 5,348 px desktop

Screenshots: `shots/en_corporate_leadership-*.jpg`, `view/en_corporate_leadership-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| LE1 | Hero (no photo) and chips | "‹ Corporate", h1 "Leadership", chips Board of Directors, Board committees, Management team | 382 | yes | — | 4 | **Keep**; make the 3 chips sticky tabs. |
| LE2 | Board of Directors | 12 px source note ("Source: Malaysia Airports corporate website, Board of Directors page, retrieved 5 December 2026. The list may have changed since. The official page is the record. Board of Directors on the official site ↗") + 11 portrait cards (photo, name, role, appointed date, "Biography") in 2 columns | 2,869 | heading and note | Overview CO4 and About AB6 (2 of them) | 12 (+?) | **Keep the portraits.** Move the source note to one line at the end of the page (it is repeated in LE4). |
| LE3 | Board committees | 7 committee cards, chair and members (names link to biographies) | 1,779 | no | The names repeat LE2 | 9 | **Collapse** behind "Board committees (7)". |
| LE4 | Management team | Source note + 18 portrait cards | 5,115 | no | — | 20 | **Keep.** Consider Board / Management as two tabs so a visitor sees one group at a time (the page would open at 3,000 px instead of 12,000). |
| LE5 | Disclaimer card | | 320 | no | | 2 | **Remove.** |

### 6.8 `/en/corporate/network` ("Our airports"): 7,874 px (9.3 screens), 4,058 px desktop

Screenshots: `shots/en_corporate_network-*.jpg`, `view/en_corporate_network-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| NW1 | Hero | Photo, "‹ Corporate", h1 "Our airports", lead, credit | about 430 | yes | — | 1 | **Shorten.** |
| NW2 | How the network is organised | Lead, "Browse all 39 airports →", 3 stat cards (5 international / 17 domestic / 17 STOLports; about 200 px each, mostly empty), list of the 5 international airports, note on Senai, Kerteh and Tanjung Manis [Official] | 1,719 | heading | Overview CO2 ("39"); passenger `/airports` | 7 (+7) | **Shorten** the 3 stat cards to one sentence with one source line (saves about 500 px). Keep the list and the note. |
| NW3 | How busy the network is | "Traffic statistics →", 4 stat cards (104.4 m, 63.3 m, 153.3 m, Istanbul over 48 m) | 1,430 | no | **Identical** cards on the overview; media-centre statistics | 3 (+10) | **Keep here only**, as one row of figures. |
| NW4 | Building the network | 3 projects: Aerotrain replacement (2 nested facts), T1 baggage handling system (2 nested facts), Kota Bharu terminal ("Read more") | 1,912 | no | Media-centre articles | 5 (+15) | **Keep; flatten** the nested fact cards to 2 lines each. |
| NW5 | Disclaimer card | | 320 | no | | 2 | **Remove.** |

Label clash: this page is "Our airports" in the sub-navigation, "The network" in the footer, and `/corporate/network` in the URL; the passenger site has "All airports" (`/airports`). Use one name ("Our airports").

### 6.9 `/en/corporate/news` ("Media centre"): 12,083 px (14.3 screens), 5,187 px desktop

Screenshots: `shots/en_corporate_news-*.jpg`, `view/en_corporate_news-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| ME1 | Hero (no photo) | h1 "Media centre", 5-line lead ("Announcements and passenger statistics, each with its date and sources. Releases from Malaysia Airports are marked; the rest is press coverage of company news."), chips Traffic statistics / News | about 570 | yes | — | 3 | **Shorten** the lead to one line. |
| ME2 | Traffic statistics | 14 rows (period · scope, figure, change, "Reported <date>", "N sources") + "Traffic statements: monthly, usually in the last week of the following month" | 2,354 | heading | Overview CO2, network NW3 | 4 (+30) | **Move below the news** and collapse to the latest 3 rows + "All statistics". |
| ME3 | News | 14 cards, **474 px each** (date, Press coverage / Malaysia Airports release, category, title, 3 to 7 line summary, Read more, label, sources) | **6,879** | no | Overview (3), sustainability (3), article "More news" (3), About milestones | 18 (+35) | **Shorten** to compact list rows (date, tag, title; about 110 px each): about 1,550 px. Summaries, labels and sources stay on the article page. |
| ME4 | Disclaimer card | | 320 | no | | 2 | **Remove.** |

### 6.10 News article `/en/corporate/news/september-2026-passenger-traffic`: 4,940 px, 2,470 px desktop

Screenshots: `shots/en_corporate_news_september-2026-passenger-traffic-*.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| AR1 | Header and body | "‹ Media centre", eyebrow, h1 (4 lines), "26 October 2026", "Press coverage", "Traffic", body paragraph, [Estimated] | 920 | yes | Media-centre card summary (the same paragraph) | 1 | **Keep.** |
| AR2 | Airports in this story | 4 chips (KLIA, Subang, Ipoh, Penang → airport pages), "‹ All news" | 275 | no | "‹ Media centre" at the top | 5 | **Keep the chips; remove** the second back link. |
| AR3 | Sources | 4 sources, **open by default** (title ↗, publisher, retrieved, as of) | 545 | no | — | 5 | **Collapse** by default ("4 sources"). |
| AR4 | More news | 3 cards | 916 | no | Media centre | 3 | **Shorten** to 3 text links. |
| AR5 | Disclaimer card | | 320 | no | | 2 | **Remove.** |

### 6.11 `/en/corporate/sustainability`: 6,397 px (7.6 screens), 3,392 px desktop

Screenshots: `shots/en_corporate_sustainability-*.jpg`, `view/en_corporate_sustainability-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| SU1 | Hero (no photo) | h1, "Climate targets and independent carbon accreditation, as published. Other sustainability reporting is on the corporate website.", "Sustainability on the corporate website ↗" | 536 | yes | — | 2 | **Keep.** |
| SU2 | Targets | 3 fact cards (net zero, 20 % renewable by 2030, about 30 % renewable at KLIA) [Estimated] + dates + sources | 1,076 | heading | News article (solar farm) | 2 (+6) | **Keep, shorten.** |
| SU3 | Airport Carbon Accreditation | Table of 5 airports and levels; "Other airports: Accreditation for the other airports in the network is not published here. Open the official site ↗" | 877 | no | 3 accreditation articles | 2 (+2) | **Keep the table; remove** the "not published" box. |
| SU4 | News | 3 cards (474 px each) | 1,624 | no | Media centre | 6 (+5) | **Replace** with one link "Sustainability news (3)". |
| SU5 | Disclaimer card | | 320 | no | | 2 | **Remove.** |

---

## 7. About this prototype, accessibility, credits, privacy, terms

### 7.1 `/en/about-this-prototype`: 15,041 px (17.8 screens), 8,418 px desktop

Screenshots: `shots/en_about-this-prototype-*.jpg`, `view/en_about-this-prototype-phone-sheet.jpg`. This is the honesty page the concept banner links to. It must stay; it can be calmer.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| AP1 | Hero | "‹ Home", h1, "An independent concept for a unified Malaysia Airports website. Here is what is real, what is simulated, and what it would take to make it a production service." | 318 | yes | — | 1 | **Keep.** |
| AP2 | Jump chips | 7 | 284 | yes | — | 7 | **Shorten** to 5 and make sticky. |
| AP3 | What this is, and what it is not | "It is" (3), "It is not" (3), "Names and marks" | 981 | heading | Banner, footer card, terms 1 and 5 | 0 | **Keep** (this is its home). |
| AP4 | Real and demonstration data | Table of 10 areas with a status pill each | 1,308 | no | — | 1 | **Keep.** |
| AP5 | How facts were sourced and dated | 5 numbered points, 2 stat cards (270 sources; 71 for the corporate section), "The four labels" | 1,742 | no | The legend on about 25 pages | 0 | **Keep** as the single home of the label definitions; shorten the 5 points. |
| AP6 | What we have not verified, airport by airport | 6 airports (KLIA has 2 paragraphs), each a long paragraph + [Suggestion] + "Checked …" + sources + "Open <airport>" | **4,913** | no | The KLIA accessibility paragraph is word for word on `/accessibility` | 11 (+23) | **Collapse** each airport (6 disclosures, about 400 px in total). |
| AP7 | What production would need | Table of 6 integrations with dependencies | 1,299 | no | — | 1 (+4) | **Keep** (pitch value); could be collapsed. |
| AP8 | Accessibility and performance targets | 2 check-lists, "Accessibility statement →" | 998 | no | The accessibility statement | 1 | **Move** to the accessibility statement; keep one link. |
| AP9 | Known limitations | 7 cards, "Privacy →", "Terms →" | 1,186 | no | Terms 2 and 4 | 2 | **Shorten** to a bullet list (about 450 px). |

### 7.2 `/en/accessibility` ("Assistance and accessibility"): 13,002 px (15.4 screens), 8,689 px desktop

Screenshots: `shots/en_accessibility-*.jpg`, `view/en_accessibility-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|---|---|---:|---|
| AC1 | Hero and chips | "‹ Help", h1, 4-line lead, 6 chips (Ask for assistance, Hidden disabilities, Accessible facilities, Not published yet, Settings for this site, Accessibility statement) | 680 | yes | — | 7 | **Keep**; 4 chips after the cuts. |
| AC2 | Ask for assistance | Through your airline (3 steps); "Read the reduced mobility guide", "Guide for older travellers"; Through the airport (special assistance page); Malaysia Airports contacts (4 cards, about 1,400 px); "My needs" (4 toggles saved for My journey) | 3,368 | heading | `/guides/reduced-mobility` (same steps); `/help/accessibility` (wheelchair question); contacts (6 places) | 13 (+11) | **Keep** the airline and airport steps. **Replace** the 4 contact cards with one "Contact Malaysia Airports" link. **Move** "My needs" to My journey (it feeds the timeline). |
| AC3 | Hidden disabilities: the Butterfly Effect | 3 steps, "Calm Rooms and sensory walls" disclosure, "Read the full guide" | 1,120 | no | `/guides/neurodivergent`; security guide | 5 (+4) | **Shorten** to 2 lines and the guide link. |
| AC4 | Accessible facilities | Step-free routes (map), Assistance services (directory), Accessible toilets (not published); Penang and Kota Kinabalu directory links | 1,012 | no | — | 6 | **Keep.** |
| AC5 | Not published yet | The KLIA accessibility gaps paragraph and "Who to ask until then" | 1,219 | no | **Identical paragraph** on `/about-this-prototype` | 2 (+3) | **Remove here** (keep in about-this-prototype), or collapse. |
| AC6 | Settings for this site | Theme (3), text size (3), high contrast, reduce motion, reset | 751 | no | Utility-bar panel; phone menu (8 controls) | 8 | **Keep here**; remove the inline copy from the phone menu (auditor 1). |
| AC7 | Accessibility statement | Last reviewed 6 December 2026; WCAG 2.2 AA aim; "How keyboard focus behaves"; "Moving headings"; "Terminal plans"; "How we test, and known limitations" disclosure; "Report a problem" (contacts again) | 2,440 | no | AP8 | 5 (+3) | **Move** to its own page (the footer already says "Accessibility statement"); keep one link here. |
| AC8 | How to read this guidance | | 449 | no | | 0 | **Remove.** |

Effect: the passenger page drops from 11,039 px of content to about 4,000; the statement keeps its full text on its own page.

### 7.3 `/en/credits` ("Photo credits"): 34,573 px (41 screens), 16,868 px desktop

Screenshots: `shots/en_credits-*.jpg`, `view/en_credits-phone-sheet.jpg`.

Blocks: hero (518), "These are not Malaysia Airports' own photographs …" note, "The Malaysia Airports name and logo" (390), "Map data" (291), 47 photographs grouped by place (KLIA T1 1,723, KLIA T2 400, aircraft 1,025, KLIA Ekspres 400, Penang 1,698, Kota Kinabalu and Sabah 2,267, Langkawi 1,699, Kuching and Sarawak 2,724, Kuala Lumpur 762, Peninsular Malaysia 2,348, Malaysian food 737, Travel 425), "Leadership portraits" (28 rows, 2,604), "Video" (4 clips, 2,290), "Using these photographs" (557), "Airline and shop logos" (**51 logos, 9,559 px**), "Typeface" (192). 163 distinct choices (mostly "Original on Wikimedia Commons" links).

Verdict: **keep** (licence attribution must stay complete) and keep it **footer-only**. **Collapse** each group behind its heading with a count ("Penang · 8 photographs"), so the page opens at about 1,500 px. Link each hero's credit to this page if the visible credit lines are removed (section 9).

### 7.4 `/en/privacy`: 9,272 px (11 screens), 5,241 px desktop

Screenshots: `shots/en_privacy-*.jpg`, `view/en_privacy-phone-sheet.jpg`.

| # | Block | What it says / does | H 390 | 1st screen | Verdict |
|---|---|---|---:|---|---|
| PR1 | Hero and 6 chips | "This prototype keeps what it remembers on your device. There are no accounts, no analytics and no tracking." | 493 | yes | **Keep**; 4 chips. |
| PR2 | In short | 4 cards (no accounts; no analytics or third-party scripts; saved items stay in this browser; the concierge sends only your question) | 787 | partly | **Keep** as 4 bullets (about 300 px). |
| PR3 | What is stored on this device, and under which keys | 10 storage keys with descriptions (`ma:preferences:v1` …) | 1,352 | no | **Collapse** (developer detail). |
| PR4 | What the concierge sends, and when | 6 numbered steps + "Notifications" | 1,339 | no | **Shorten** to 3 lines. |
| PR5 | What we measure, and how to turn it off | 4 paragraphs + "Count my visits in the anonymous totals" toggle | 1,024 | no | **Keep the toggle**, shorten the text. |
| PR6 | Clear your data | "On this device now", "Clear all data on this device", "Or use your browser" | 622 | no | **Keep.** |
| PR7 | How a production service would handle personal data | Design-intention box, 6 cards (accountability … transfers abroad), Malaysia Airports' own privacy notice | 1,691 | no | **Move** the 6 cards to about-this-prototype "What production would need", or collapse. Keep the link to Malaysia Airports' notice. |

`/help/privacy` (3 questions) repeats this page; fold it in.

### 7.5 `/en/terms`: 4,615 px (5.5 screens), 2,630 px desktop

Screenshots: `shots/en_terms-*.jpg`. Blocks: hero (415, with "These terms describe the prototype as built in November 2026."), 9 numbered clauses in one card (about 2,240: what this site is, not for travel decisions, official channels prevail, no warranty, names and marks, links, using the site, your data, help), "Privacy →" and "About this prototype →". 3 content choices.

Verdict: **keep as is.** Legal text belongs in the footer and is already short. Optionally remove the card frame so it reads as a plain document.

---

## 8. `/en/design-system`: should it be reachable at all?

Facts: 56,886 px on the phone (67 screens), 32,807 px on the desktop; 17 sections (principles, colour, measured contrast with 151 pairs, typography, space and motion, photography, icons, actions, form controls, containers, data display, flight status, status and provenance, the board, the shops directory, page furniture, art and patterns); 105 distinct choices; 316 runs of small text. It is `noindex, nofollow`, `Disallow`-ed in `robots.txt` and not in the sitemap, **but it is linked from the footer of every one of the 153 pages** ("Transparency and legal → Design system"). Screenshots: `shots/en_design-system-*.jpg`, `view/en_design-system-phone-sheet.jpg`.

Verdict: **remove it from the footer.** It is engineering documentation, not passenger content, and it adds a sixth item to the footer's legal column. Keep the URL working and unlinked for the team (it is useful in the pitch), or link it **once** from `/about-this-prototype` under "How this prototype was built", which is where a pitch audience would look. Keep `noindex` and the `robots.txt` rule.

---

## 9. Small print up front

### 9.1 What appears, and where

| Kind | Where | Count in my 22 passenger pages | Verdict |
|---|---|---:|---|
| Concept banner "Concept prototype, not official ›" | Top of every page | 1 per page | **Keep (rule).** |
| Alert strip "Example only: a critical disruption would be announced here. [Demo] Details ›" | Top of every page | 1 per page | Keep (round 14); one line on the phone (auditor 1). |
| Footer "What this prototype is" card + legal line | Every page | 2 per page | Auditor 1: remove the card, keep the legal line and the trademark credit. |
| Corporate "An independent concept, not the official corporate website" card | 10 corporate pages + 14 articles | 1 per page | **Remove** (section 6.0). |
| Label badges (Official, Estimated, Suggestion, Demonstration data) | Help, guides, notices, corporate, accessibility, about | about 180 (32 of them in legends) | **Keep on facts and steps (rule)**; remove them from lists and teasers (news cards, legends). |
| "N sources" disclosures | Same | **211** | **Consolidate** into one sources list per page (guides, corporate pages); on contact cards, one "Sources" line per page. |
| "As of …" / "Checked …" / "Reported …" dates | Corporate facts, guide heroes, statistics | about 60 on corporate pages + 1 per guide | **Shorten**: one "Figures as of …" line per section where the dates match (most corporate figures share 20 January 2026 or 16 November 2026). |
| "How to read this guidance" legend (4 items) | Help hub, every help topic, guides hub, every guide, notices, accessibility | 8 of my pages (about 26 site-wide: the help and guide pages share one template) | **Remove**; one definition on about-this-prototype and a link. |
| "Not published" statements | Business 7, accessibility 8, about-this-prototype 5, help contact 3, help hub 3, corporate contact 2, sustainability 2, careers 1, notices 1, privacy 1 | 33 | **Remove** where nothing can be done (business channels, careers graduates, media contact, "other airports", hours and scope). **Keep** where it tells a passenger who to ask instead (accessibility, collapsed). |
| Hero photo credits ("Photo: …, CC …") | guides, departing guide, corporate overview, about, business, network | 6 | **Move to `/credits`** and link it from each page (for example a small "Photo credits" link in the footer row, already present). Check the CC BY-SA wording with the owner: a credits page linked from every page is the usual practice. The CC0 credit needs no attribution at all. |
| Eyebrows "Help centre", "Guide", "Malaysia Airports corporate" | Topic and corporate pages | 1 per page | **Remove** (they repeat the back link). |
| "This prototype …" sentences inside content | Help contact ("cannot answer for the airport"), careers ("does not take applications"), governance ("cannot take a report"), notices (simulated-flights notice) | 4+ | **Remove** except where the action would otherwise look real (careers: keep "Apply on the official portal"). |
| Leadership source notes (12 px, 4 lines) | Board and management sections | 2 | **One line** at the end of the page. |

### 9.2 Small print on the first screen

On every page in my area the phone's first screen carries 6 to 9 runs of 12 px text. Most come from the shell (the alert strip's "Example only … Demo", the banner). The pages add: a photo credit (guides, departing, corporate overview, about, business, network), "Applies to: International flights" and an Official badge (security guide), the "Demo" badge in the notices demo panel, and the date and tag line on the news article. After the shell changes in audit 1, removing the 6 hero credits and the guide-hero metadata leaves **no page-level small print on any first screen in my area**.

---

## 10. Malay spot-check

| Page | Height 390 (English) | Height 390 (Malay) | Change | Height 1440 (Malay) | First-screen choices 390 (Malay) |
|---|---:|---:|---:|---:|---:|
| `/ms/help` | 11,081 | 11,681 | +5.4 % | 5,725 | 12 |
| `/ms/guides` | 9,867 | 10,084 | +2.2 % | 5,541 | **11** (one chip fewer) |
| `/ms/guides/departing` | 11,363 | 12,239 | +7.7 % | 6,517 | 12 |
| `/ms/notices` | 4,538 | 4,789 | +5.5 % | 2,638 | 8 |
| `/ms/corporate` | 9,197 | 9,360 | +1.8 % | 5,095 | 11 |
| `/ms/corporate/about` | 10,349 | 10,781 | +4.2 % | 11,279 | 17 |
| `/ms/about-this-prototype` | 15,041 | **16,484** | **+9.6 %** | 9,041 | 15 |
| `/ms/accessibility` | 13,002 | 14,047 | +8.0 % | 9,326 | 15 |

Seen on the Malay screenshots (`view/first-screens-ms-en.jpg`):

- `/ms/help`: the hero call card is taller ("Telefon Malaysia Airports", longer labels), so the search field "Cari bantuan" sits **behind the bottom bar**: only its top edge shows on the first screen.
- `/ms/corporate`: the h1 "Syarikat yang mengendalikan lapangan terbang Malaysia" takes 4 lines and the 5-line lead fills the rest; the hero is the whole first screen. The sub-navigation fits ("Korporat", "Laman penumpang", "Bahagian: Ringkasan").
- `/ms/notices`: as in English, no real notice is on the first screen.
- Label clash: "Rancang perjalanan" (guides) beside the bottom bar's "Perjalanan" (My journey) is closer than the English pair. Rename the guides (section 4.1).
- The Vision and Brand promise quotes stay in English with "Published in English" notes. That is correct, but it is 2 more small-print lines that disappear when the quotes leave the overview.

---

## 11. Verdict summary

### 11.1 Remove (unnecessary; the content exists elsewhere or says nothing a visitor can act on)

| Item | Pages | Saving on the phone |
|---|---|---:|
| Help hub: Who handles what, If it is not resolved (moved to feedback), full contact list, Official pages, Scam card, legend | `/help` | about 7,000 px |
| Help topics: legend, "Still need help?", circular "Official contacts" on `/help/contact`, the contact page's single repeated question | 11 topic pages | about 700 px each |
| Help topics "About this prototype" and "Privacy and your data" (fold into their pages) | `/help/about-this-site`, `/help/privacy` | 2 pages |
| Guides hub: scope chips, "Your own timeline", "Something gone wrong?", legend; moving photo and Pause | `/guides` | about 1,300 px (plus about 4,700 from compact tiles) |
| Guide pages: "On this page" chips, legend, help card, 4 duplicate KLIA notes | 11 guides | 1,000 to 3,000 px each |
| Notices: status counts card, filters (until there are more than 10 notices), the simulated-flights notice, legend | `/notices` | about 900 px |
| Corporate: the disclaimer card on all 24 pages; overview statistics, slogans, leaders and "Travelling?" card; about's leadership block; business "Not published" rows; careers leadership and graduate boxes; contact media box; governance company number, privacy and scam cards; sustainability news cards | 10 + 14 pages | 320 px per page, plus 1,000 to 4,000 px on the overview, business and sustainability |
| Accessibility: the duplicate "Not published yet" paragraph, the 4 contact cards, the legend | `/accessibility` | about 3,000 px |
| Design system link in the footer | every page | 1 footer row |

### 11.2 Collapse behind a tap (keep the content, show the headline)

Departing-guide airport notes (by airport); about's privatisation details, earlier milestones, group companies, agreements and awards (on the desktop too); governance annual reports before 2023; leadership board committees; media-centre statistics; article sources; about-this-prototype per-airport gaps; privacy storage keys; credits groups; per-step "N sources" (consolidated into one list per page).

### 11.3 Move

| What | From | To |
|---|---|---|
| The section directory ("Explore the company") | Overview, y = 3,422 | Directly under the overview hero |
| Help topics ("Browse by topic") | Help hub, y = 1,632 | Directly under the search |
| Notices list | Below status, demo and filters | Directly under the h1 (demo example after it) |
| Accessibility statement | Inside `/accessibility` | Its own page (footer "Accessibility statement") |
| "If it is not resolved" | Help hub | `/help/feedback` |
| Passenger and corporate contact channels | 6 pages | One contact page (merge `/help/contact` and `/corporate/contact`) |
| "My needs" toggles | `/accessibility` | My journey |
| Production privacy intentions; accessibility and performance targets | `/privacy`; `/about-this-prototype` | about-this-prototype "What production would need"; the accessibility statement |
| Hero photo credits | 6 hero images | `/credits` |
| Design system | Footer | Unlinked, or one link on about-this-prototype |

### 11.4 Shorten

All hero leads to one line; guide and news cards to compact equal tiles or list rows (and never equal heights in a single column); corporate stat cards to one row with one source line; network stat cards to one sentence; business areas to title and one line; known limitations to a bullet list; privacy "In short" to 4 bullets.

### 11.5 Proposed "at a glance" contents for these areas

These fit auditor 1's proposed category menus (`audit-shell-home.md`, section 9.2). Every page in my scope is named once.

| Where | Items shown at a glance |
|---|---|
| **Help** menu (desktop menu that opens; phone Menu → Help) | Help centre · Travel notices · Assistance and accessibility · Contact Malaysia Airports · Scam alerts · Feedback and complaints |
| **Help centre** page, first screen | Search, then the topics as compact rows: Flights and disruption · Baggage · Lost property · Terminals and finding your way · Parking and transport · Assistance · Feedback and complaints · Scam alerts · Contact |
| **Plan** menu (renamed "Travel guides") | Before you fly: First time flying · Departing · Check-in and bag drop · Security · Baggage. Borders and arriving: Immigration and customs · Arriving. Extra needs: Families · Reduced mobility · Hidden disabilities · Older travellers. Changing planes at KLIA |
| **Corporate** sub-navigation (sticky) and overview first screen | Overview · About · Leadership · Our airports · Business with us · Sustainability · Careers · Media centre · Governance · Contact |
| **Footer**, as the complete directory | Add an "About Malaysia Airports" column with all 10 corporate pages (today only 3). "About this site" column: About this prototype · Privacy · Terms · Accessibility statement · Photo credits (no Design system, no second accessibility link). The guides and help topics belong in the passenger columns auditor 1 proposes. |

Desktop: the corporate site link moves out of the 12 px utility bar into the footer column and the "More from Malaysia Airports" area of the menus. Phone: "Corporate site" and "About this prototype" are below the first screen of the Menu sheet today; with category menus they stay one row each, but in the footer directory too.

### 11.6 Completeness check (nothing a passenger needs becomes unreachable)

| Page | Reachable after the changes from |
|---|---|
| `/help` | Navigation / Help menu, footer, every help and guide page |
| 11 help topics (9 if about-this-site and privacy fold in; their URLs redirect) | Help centre first screen, Help menu (6 by name), footer passenger column, "Common questions" |
| `/guides` and 11 guides | Travel guides menu (all 11 by name), footer, guides page (all on 2 screens), and links from the airport pages (auditor 2) |
| `/notices` | Alert strip, Help menu, footer, home and airport notice slots |
| `/corporate` and 9 sections | Sticky corporate sub-navigation, overview first screen, footer "About Malaysia Airports" column (all 10), "More from" link in the menus |
| News articles | Media centre list (compact), overview "Latest news" (3) |
| `/about-this-prototype` | Concept banner, footer |
| `/accessibility` and the statement | Help menu, utility "Assistance", footer (statement) |
| `/credits` | Footer, and the link that replaces each visible hero credit |
| `/privacy`, `/terms` | Footer |
| `/design-system` | Direct URL, and optionally one link on about-this-prototype (no longer in the footer) |

No content is deleted outright except statements of absence ("Not published", "Hours and scope not published"), duplicate copies, and promo cards that point to destinations already in the navigation.

---

## Appendix: screenshot index

All paths are under `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/audit-help-corp/`.

Full-page screenshots, phone and desktop (`shots/<page>-phone.jpg`, `shots/<page>-desktop.jpg`):

| Page | File stem |
|---|---|
| `/en/help` | `shots/en_help` |
| `/en/help/contact` | `shots/en_help_contact` |
| `/en/help/baggage` | `shots/en_help_baggage` |
| `/en/guides` | `shots/en_guides` |
| `/en/guides/departing` | `shots/en_guides_departing` |
| `/en/guides/security` | `shots/en_guides_security` |
| `/en/notices` | `shots/en_notices` |
| `/en/corporate` | `shots/en_corporate` |
| `/en/corporate/about` | `shots/en_corporate_about` |
| `/en/corporate/business` | `shots/en_corporate_business` |
| `/en/corporate/careers` | `shots/en_corporate_careers` |
| `/en/corporate/contact` | `shots/en_corporate_contact` |
| `/en/corporate/governance` | `shots/en_corporate_governance` |
| `/en/corporate/leadership` | `shots/en_corporate_leadership` |
| `/en/corporate/network` | `shots/en_corporate_network` |
| `/en/corporate/news` | `shots/en_corporate_news` |
| `/en/corporate/news/september-2026-passenger-traffic` | `shots/en_corporate_news_september-2026-passenger-traffic` |
| `/en/corporate/sustainability` | `shots/en_corporate_sustainability` |
| `/en/about-this-prototype` | `shots/en_about-this-prototype` |
| `/en/accessibility` | `shots/en_accessibility` |
| `/en/credits` | `shots/en_credits` |
| `/en/privacy` | `shots/en_privacy` |
| `/en/terms` | `shots/en_terms` |
| `/en/design-system` | `shots/en_design-system` |
| Malay | `shots/ms_help`, `shots/ms_guides`, `shots/ms_guides_departing`, `shots/ms_notices`, `shots/ms_corporate`, `shots/ms_corporate_about`, `shots/ms_about-this-prototype`, `shots/ms_accessibility` |

Other images:

- `shots/menu-phone.jpg`: the phone Menu sheet opened on `/en/help`.
- `shots/corporate-sections-open-phone.jpg`: the corporate "Sections" disclosure opened on the phone.
- `view/<page>-phone-sheet.jpg`: each phone full-page screenshot cut into columns side by side (easier to read than a 10,000 px strip). `view/en_corporate_about-desktop-sheet.jpg` shows the expanded desktop version of corporate about.
- `view/first-screens-ms-en.jpg`: phone first screens, Malay and English, of help, corporate, the departing guide and notices.
- `view/first-screens-desktop.jpg`: desktop first screens of help, guides, corporate, notices, the departing guide and accessibility.

Raw data: `data/*.json` (blocks per page and view), `ol/*.json` (headings, choices with positions and visibility, small text), `html/*.html` (server HTML of the 153 English sitemap URLs used for the inbound-link counts), `map.txt`, `en-urls.txt`.
