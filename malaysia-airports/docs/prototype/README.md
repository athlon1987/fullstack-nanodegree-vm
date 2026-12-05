# Prototype gallery: critical journeys, desktop and phone

Deliverable 5 evidence for the concept redesign of the Malaysia Airports passenger and corporate websites. All 117 images below (30 journeys) were taken on the production build checked in Round ten of `docs/qa/verification.md` (build ID `BeITRI65XRuMfqh-GxKur`). Every earlier image was taken again under its own file name, because this round changed the header and footer of every page (the Malaysia Airports logo), redrew the map and added motion; journeys 28 to 30 (a coming-soon page, a network page and a close-up of the map) and a third view of the home page are new. Nothing was mocked or retouched, and no code was changed for the capture; the one adjustment, a shifted server clock, is explained under "How the screens were captured". This is a concept prototype, not an official Malaysia Airports website. The Malaysia Airports name and logo are trademarks of Malaysia Airports Holdings Berhad, used at the client's request in this private concept presentation; the logo is traced from the file on malaysiaairports.com.my. Flight data is simulated, maps are schematic, the photographs are licensed Wikimedia Commons images rather than Malaysia Airports' own, and anything a source does not publish is shown as "Not published".

## How to read the screens

- **Provenance labels.** Official: from the airport, an airline or a government body. Estimated: our calculation, a typical value, or a detail reported only by third parties. Suggestion: optional advice. Not published: no source gives it, so the site does not guess.
- **Demonstration data.** Gold "Demo" chips with a flask icon, and "Demonstration data · Simulated, not live" notes on boards and flight cards, mark everything simulated: flights, gates, times, statuses, queue estimates and the schematic maps.
- **Coming soon.** In an airport's section bar, sections with content are solid; sections without content for that airport yet are dashed, marked "Coming soon", and open a coming-soon page at the section's real address (journey 28). Network pages such as "Transport and parking" list every airport as ready now or coming soon (journey 29).
- **Photographs and credits.** Each photograph carries a credit pill (photographer and licence); `/en/credits` lists all 46 image files, the Natural Earth coastlines and the logo. The "Concept prototype, not an official Malaysia Airports website" strip heads every page.
- **Local data.** My journey, the parking note, the remembered airport, display settings and saved offline pages stay in the browser; the pages say so where it matters.
- **Times.** Screens show airport time on a demonstration clock of Sunday 22 November 2026, between 09:20 and about 09:24, and 09:26 for journey 25 (journey 27 excepted). Statuses move on within minutes, so compare screens by their "Updated" time.
- **Motion.** The pages now move: content rises into view, heroes settle, the map draws its lines and the board's rows turn over. Every image shows a page at rest, after its animations have finished.

## Measured results (copied from `docs/qa/verification.md`, Round ten)

These figures are copied, not re-measured; the gallery capture took no timings. Round ten was run on 5 December 2026 on two production builds of the current tree; build 2, left in `.next`, is the one photographed here. Lighthouse ran on a machine about 1.7 times faster than round nine's, so its TBT and performance scores are not comparable with round nine's (R10-7).

**Measured**

- Build and static checks: the build succeeds with **0 warnings** and **925 static pages** (round nine 366; the 538 coming-soon pages and 14 network pages are new), 907 HTML files, 224.2 MB; TypeScript and ESLint **0**; unit tests **662 of 662** in 49 files; `npm audit --omit=dev` **0** (with development packages, 1 critical and 1 low, development only).
- End-to-end (Playwright, 764 tests, desktop 1440 x 900 and phone Pixel 7 390 x 844, 4 workers): the final full run **716 passed, 1 failed**, 47 skipped. The failure is the terminal map test's intermittent `target-size` from round nine (**12 of 40** repeats with four workers, 0 of 20 with one; the map's code unchanged since round nine). No test was loosened.
- Accessibility: **axe 0 violations** on 464 loads (58 page types, the coming-soon and network pages included, English and Malay, light and dark) and on 40 loads with all 572 disclosures open. Lighthouse accessibility **100** in all 36 runs.
- Text over photographs: **0 under 4.5:1** in **6,494** settled runs (lowest 5.23:1) and in **3,828** runs caught mid-animation (lowest 5.29:1).
- Motion: every page is complete under reduced motion, in print and without scroll-driven animations (180 loads); the `h1` is never animated.
- Lighthouse mobile (13.6, simulated slow 4G, 4x CPU, median of 3; `docs/qa/lighthouse-round10/`):

  | Page | Performance | LCP | TBT | CLS |
  |---|---|---|---|---|
  | `/en` | 89 | 3.33 s | 104 ms | 0 |
  | `/en/kul` | 91 | 3.47 s | 73 ms | 0 |
  | Terminal map | 100 | 1.36 s | 46 ms | 0.003 |
  | Transport | 94 | 3.03 s | 66 ms | 0 |
  | Parking | 93 | 3.11 s | 43 ms | 0 |
  | Guides hub | 93 | 3.12 s | 43 ms | 0 |
  | Concierge | 100 | 1.36 s | 48 ms | 0 |
  | Help | 100 | 1.36 s | 78 ms | 0 |
  | Departures board | 99 | 1.21 s | 124 ms | 0.001 |
  | Flight page (AK 6336, 5 December) | 99 | 1.51 s | 85 ms | 0 |
  | All airports (directory, new in the set) | 80 | 3.77 s | 355 ms | 0 |
  | Parking at Kuching, coming soon (new) | 94 | 3.05 s | 46 ms | 0 |

  LCP 2.5 s or less on **5 of 12** (round nine's five: map, concierge, help, board, flight page); performance 95 or more on **5 of 12**; TBT 200 ms or less on **11 of 12**; CLS 0.1 or less on **12 of 12**.
- Layout shift with a 4x slower CPU: **168 of 168** loads on 7 pages at 0.1 or less, the largest 0.034 (KLIA overview, Malay, 1440 px).
- First-load JavaScript (gzip): home **197.4 KB**; **22 of 47** routes at 170 KB or less; CSS 37.5 KB.
- Links and metadata: **0 broken** of 3,482 links in the static HTML (1,028 pages) and of 1,791 after hydration (301 pages); **702 of 702** airport and section addresses answer 200 (538 of them coming-soon pages); canonical and hreflang correct on **292 of 292** pages; no `h1` hidden; credits list 46 image files.

**Judgement (verification's, against the brief)**

- The four round-ten requests (a smoother map, motion, the real logo, a page for every missing section) are delivered and accepted, after two regressions from the polish passes were fixed in product code during verification.
- Met: accessibility, contrast over photographs (mid-animation included), layout shift and links. Not met in the lab: LCP on the seven photo-led pages (3.03 to 3.77 s) and the directory's TBT (355 ms). Task success cannot be measured in a prototype.
- Open issues, ranked in verification's R10-14: 1 LCP and TBT on photo-led first screens (the directory first); 2 the intermittent tests; 3 the fare text changing while KLIA's fares card rises; 4 the design critique's items, among them the network pages' small map; 5 the dimmed airport codes on that map; 6 `/en/KUL` answering 404; 7 KLIA's overview shifting outside Malaysia's time zone; 8 224 MB of static HTML; 9 the development-only audit findings; 10 thin budget margins; 11 carried items.

## Before and after the redesign

Three screens from the redesign previews in `docs/design/redesign-preview/`, beside the same screen in this gallery. The previews were taken at the same sizes as the gallery images.

| Before | Now | What changed |
|---|---|---|
| <a href="../design/redesign-preview/stage1-home-desktop.jpg"><img src="../design/redesign-preview/stage1-home-desktop.jpg" width="300" alt="Stage one of the redesign, home page on desktop: the headline and flight search over a drawn KLIA roof line on a dark blue gradient, with no photograph."></a> | <a href="screenshots/01-home-desktop.jpg"><img src="screenshots/01-home-desktop.jpg" width="300" alt="Home page now: the Malaysia Airports logo in the header, and the same headline and search over a photograph of Mount Kinabalu, with the Departing now card beside them."></a> | Stage one drew the KLIA roof line on a gradient; the first design critique (`docs/design/critique-redesign1.md`, 5.8 of 10) listed "There is not a single photograph" first among its findings. The home now leads with a credited photograph, and since round ten the header carries the Malaysia Airports logo in place of the prototype's own mark. Journey 01. |
| <a href="../design/redesign-preview/stage1-klia-mobile.jpg"><img src="../design/redesign-preview/stage1-klia-mobile.jpg" width="150" alt="Stage one, KLIA overview on the phone: no photograph; the airport name, the time with MYT (UTC+8) and the flight search all on the first screen."></a> | <a href="screenshots/05-klia-terminal-1-mobile.jpg"><img src="screenshots/05-klia-terminal-1-mobile.jpg" width="150" alt="KLIA overview on the phone now: an aerial photograph of KLIA above the airport name and time; the flight search is below the first screen."></a> | The stage 1c fix pass put a photograph on the phone's first screen (`docs/design/critique-redesign2.md`). It costs the flight search its place on the first screen at 390 x 664 (observation 9). Journey 05. |
| <a href="../design/redesign-preview/stage2-transport-desktop.jpg"><img src="../design/redesign-preview/stage2-transport-desktop.jpg" width="300" alt="Stage two, transport page on desktop: a band of the KLIA aerial photograph above the heading and the published fares card."></a> | <a href="screenshots/12-transport-kl-sentral-desktop.jpg"><img src="screenshots/12-transport-kl-sentral-desktop.jpg" width="300" alt="Transport page now: a band of KLIA Terminal 1's roofline above the same heading and fares card."></a> | Stage two reused the KLIA aerial on the transport page, and round nine put a KLIA Ekspres train in the band. Round ten gives the band Terminal 1's roofline and moves the train onto the KLIA Ekspres option card (journey 12, second view), the only option with a photograph. The layout is otherwise unchanged. Journey 12. |

## Journeys

| # | Journey | Route | Screens |
|---|---|---|---|
| 01 | [Home](#01-home) | `/en` | 6 |
| 02 | [Home in Bahasa Malaysia](#02-home-in-bahasa-malaysia) | `/ms` | 4 |
| 03 | [Home in dark mode](#03-home-in-dark-mode) | `/en` | 4 |
| 04 | [Airport chooser](#04-airport-chooser) | `/en` | 4 |
| 05 | [KLIA overview, Terminal 1](#05-klia-overview-terminal-1) | `/en/kul?t=T1` | 4 |
| 06 | [Flight search, inline results](#06-flight-search-inline-results) | `/en` | 2 |
| 07 | [Departures board](#07-departures-board) | `/en/kul/flights?dir=d` | 4 |
| 08 | [Flight detail and journey timeline](#08-flight-detail-and-journey-timeline) | `/en/kul/flights/mh2626-20261122-d` | 4 |
| 09 | [My journey: saved flight and parking note](#09-my-journey-saved-flight-and-parking-note) | `/en/journey` | 4 |
| 10 | [Terminal map: route to a gate](#10-terminal-map-route-to-a-gate) | `/en/kul/map?from=l5-kerb&to=g-gates-c` | 4 |
| 11 | [Facilities filtered to prayer rooms](#11-facilities-filtered-to-prayer-rooms) | `/en/kul/facilities?cat=prayer-room` | 4 |
| 12 | [Transport planner to KL Sentral](#12-transport-planner-to-kl-sentral) | `/en/kul/transport` | 4 |
| 13 | [Parking](#13-parking) | `/en/kul/parking` | 4 |
| 14 | [Shop and dine](#14-shop-and-dine) | `/en/kul/shop-dine` | 4 |
| 15 | [Lounges and rest](#15-lounges-and-rest) | `/en/kul/lounges` | 4 |
| 16 | [Transit planner: Terminal 1 to Terminal 2, self-transfer](#16-transit-planner-terminal-1-to-terminal-2-self-transfer) | `/en/kul/transit?from=T1&to=T2&ticket=self&arr=intl&dep=intl&layover=180` | 4 |
| 17 | [Accessibility hub](#17-accessibility-hub) | `/en/accessibility` | 4 |
| 18 | [Guide: flying internationally for the first time](#18-guide-flying-internationally-for-the-first-time) | `/en/guides/first-time` | 4 |
| 19 | [Help centre](#19-help-centre) | `/en/help` | 4 |
| 20 | [Concierge: "How do I get from Terminal 1 to Terminal 2?"](#20-concierge-how-do-i-get-from-terminal-1-to-terminal-2) | `/en/concierge` | 4 |
| 21 | [Search palette with results](#21-search-palette-with-results) | `/en` | 2 |
| 22 | [Travel notices](#22-travel-notices) | `/en/notices` | 2 |
| 23 | [Corporate home](#23-corporate-home) | `/en/corporate` | 4 |
| 24 | [About this prototype](#24-about-this-prototype) | `/en/about-this-prototype` | 4 |
| 25 | [Directory-only airport: Ipoh](#25-directory-only-airport-ipoh) | `/en/iph` | 4 |
| 26 | [Designed 404](#26-designed-404) | `/en/no-such-page` | 2 |
| 27 | [Offline page](#27-offline-page) | `/en/offline` | 3 |
| 28 | [Coming-soon page: parking at Kuching](#28-coming-soon-page-parking-at-kuching) | `/en/kch/parking` | 6 |
| 29 | [Network page: transport and parking](#29-network-page-transport-and-parking) | `/en/transport` | 6 |
| 30 | [Malaysia map close-up](#30-malaysia-map-close-up) | `/en/airports` | 4 |

To open a route locally, from the project root run `npx next start` (it uses the build in `.next`; run `npm run build` first if it is missing), then open `http://localhost:3000` followed by the route. Flight pages and the boards follow the real clock, so they will not match these screens.

### 01 Home

Route: `/en`

**What the passenger can do:** Search departures or arrivals across 21 airports, see the next KLIA departures, pick a journey mode (departing, arriving, transiting, meeting someone) and jump to six tasks; further down, a sample flight shows the step-by-step journey timeline, then the gateways to Kuala Lumpur and a map of all 39 airports.  
**What to notice:** The Malaysia Airports logo in the header, new this round; the full-bleed photograph of Mount Kinabalu behind the headline, with its credit pill ("Photo: Angah hfz, CC BY-SA 4.0"); the glass "Departing now" card, labelled "Demo · Simulated, not live."; the operational notice strip, now Kota Kinabalu's immigration check (observation 6), and "Services at KLIA now: 1 service has a notice". The third view is new: "Gateways to Kuala Lumpur" and the "One network, 39 airports" band with the redrawn two-panel map. On the phone the six tasks become a row of chips that scrolls sideways, the second view starts at the sample flight (QR 857 to Doha), and the map labels only the international airports (observation 3).

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/01-home-desktop.jpg"><img src="screenshots/01-home-desktop.jpg" width="600" alt="Home page, first screen: the Malaysia Airports logo, the headline &quot;Your journey, beautifully connected.&quot; over a photograph of Mount Kinabalu, the flight search, the &quot;Departing now&quot; card for KLIA (SQ 138 to Singapore on Final call, AK 6556 Boarding, MH 1694 Check-in open), four journey modes, six task tiles and the notice &quot;Flying from Peninsular Malaysia? Sabah has its own immigration check&quot;."></a></td><td valign="top"><a href="screenshots/01-home-mobile.jpg"><img src="screenshots/01-home-mobile.jpg" width="220" alt="Home page on the phone: the logo, the Mount Kinabalu photograph, the headline, the flight search (&quot;Flight, city or airline&quot;) with &quot;Search arrivals instead&quot;, four journey modes and the first task chips (Flights, Transport, Parking) above the tab bar."></a></td></tr>
<tr><td valign="top"><a href="screenshots/01-home-desktop-2.jpg"><img src="screenshots/01-home-desktop-2.jpg" width="600" alt="Home page, second view: &quot;Your journey, step by step&quot; with the Official, Estimated and Suggestion legend beside a sample flight card, QR 857 Kuala Lumpur to Doha 12:10, labelled Demo, with three timeline steps and &quot;Find your flight&quot; and &quot;Save for later&quot;."></a></td><td valign="top"><a href="screenshots/01-home-mobile-2.jpg"><img src="screenshots/01-home-mobile-2.jpg" width="220" alt="Home page on the phone, second view: the sample flight card, QR 857 Kuala Lumpur to Doha 12:10, labelled Demo, with the steps &quot;Be at the airport by 10:15&quot; (Estimated) and &quot;Check-in is on Level 5&quot; (Official)."></a></td></tr>
<tr><td valign="top"><a href="screenshots/01-home-desktop-3.jpg"><img src="screenshots/01-home-desktop-3.jpg" width="600" alt="Home page, third view: &quot;Gateways to Kuala Lumpur&quot; with photograph cards for KLIA Terminal 1 and KLIA Terminal 2 and a drawn card for Subang, then the &quot;One network, 39 airports&quot; band: 5 international airports, 17 domestic airports, 17 STOLports, &quot;Browse the directory and map&quot;, and the map of Peninsular Malaysia and of Sabah, Sarawak and Labuan with its legend and coastline note."></a></td><td valign="top"><a href="screenshots/01-home-mobile-3.jpg"><img src="screenshots/01-home-mobile-3.jpg" width="220" alt="Home page on the phone, third view: &quot;One network, 39 airports&quot;, the counts 5, 17 and 17, &quot;Browse the directory and map&quot; and the top of the Peninsular Malaysia panel with LGK and PEN marked."></a></td></tr>
</table>

### 02 Home in Bahasa Malaysia

Route: `/ms`

**What the passenger can do:** Use the same home page in Bahasa Malaysia: navigation, search, journey modes, tasks, notices and the demonstration flight board.  
**What to notice:** The Malay headline "Semak penerbangan, rancang perjalanan anda." and the eyebrow "Selamat datang · 39 lapangan terbang, satu perjalanan yang terhubung"; statuses are translated ("Panggilan terakhir", "Menaiki pesawat", "Daftar masuk dibuka"), as are the board's column heads and its "Data demonstrasi" note; the phone search uses the short placeholder "Penerbangan". The Malay notice strip is two lines long, so at 1440 x 900 the hero's photo credit sits on the bottom edge of the first screen (observation 8). On the desktop board the Malay status chips are cut off at the card's right edge (observation 1).

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/02-home-bahasa-malaysia-desktop.jpg"><img src="screenshots/02-home-bahasa-malaysia-desktop.jpg" width="600" alt="Laman utama in Bahasa Malaysia, first screen: the headline &quot;Semak penerbangan, rancang perjalanan anda.&quot; over the Mount Kinabalu photograph, the &quot;Berlepas sekarang&quot; card (SQ 138 to Singapura &quot;Panggilan terakhir&quot;, AK 6556 to Langkawi &quot;Menaiki pesawat&quot;, MH 1694 to Langkawi &quot;Daftar masuk dibuka&quot;), journey modes (Berlepas, Tiba, Transit, Menjemput), six task tiles and the notice &quot;Terbang dari Semenanjung Malaysia? Sabah mempunyai pemeriksaan imigresen sendiri&quot;."></a></td><td valign="top"><a href="screenshots/02-home-bahasa-malaysia-mobile.jpg"><img src="screenshots/02-home-bahasa-malaysia-mobile.jpg" width="220" alt="Laman utama in Bahasa Malaysia on the phone: the headline, the search with the placeholder &quot;Penerbangan&quot; and &quot;Cari penerbangan tiba&quot;, the journey modes and the first task chips (Penerbangan, Pengangkutan)."></a></td></tr>
<tr><td valign="top"><a href="screenshots/02-home-bahasa-malaysia-desktop-2.jpg"><img src="screenshots/02-home-bahasa-malaysia-desktop-2.jpg" width="600" alt="Bahasa Malaysia board preview, &quot;Penerbangan seterusnya, sepintas lalu&quot;: the &quot;Data demonstrasi&quot; note, &quot;Ahad, 22 November&quot;, &quot;Dikemas kini 09:20&quot; and eight departures from SQ 138 (09:00 struck through, now 09:40) to FY 2314 at 10:15; the status chips are cut off at the card&#x27;s right edge (&quot;Panggilan terakh…&quot;, &quot;Menaiki pesawa…&quot;)."></a></td><td valign="top"><a href="screenshots/02-home-bahasa-malaysia-mobile-2.jpg"><img src="screenshots/02-home-bahasa-malaysia-mobile-2.jpg" width="220" alt="Bahasa Malaysia board preview on the phone: the heading, &quot;Demo · Simulasi, bukan langsung.&quot;, &quot;Berlepas&quot;, &quot;Ahad, 22 November&quot;, &quot;Dikemas kini 09:20&quot; and the first card, SQ 138 to Singapura, 09:00 struck through and now 09:40, &quot;Panggilan terakhir&quot;, gate H10."></a></td></tr>
</table>

### 03 Home in dark mode

Route: `/en`. With the device set to a dark theme (or Display settings > Theme > Dark).

**What the passenger can do:** Read the site in a dark theme, taken from the device setting or chosen under Display settings.  
**What to notice:** The photograph hero looks the same in both themes; the search card turns dark, and below the hero the page and the board switch to the dark palette. The "Demonstration data" note and the gold Demo chip stay as visible as in the light theme.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/03-home-dark-mode-desktop.jpg"><img src="screenshots/03-home-dark-mode-desktop.jpg" width="600" alt="Home page in dark mode, first screen: the same photograph hero with a dark search card, the &quot;Departing now&quot; card (SQ 138 Final call, AK 6556 Boarding, MH 1694 Check-in open), journey modes, task tiles and the notice strip."></a></td><td valign="top"><a href="screenshots/03-home-dark-mode-mobile.jpg"><img src="screenshots/03-home-dark-mode-mobile.jpg" width="220" alt="Home page in dark mode on the phone: the photograph, the headline, a dark search card, the journey modes and the first task chips."></a></td></tr>
<tr><td valign="top"><a href="screenshots/03-home-dark-mode-desktop-2.jpg"><img src="screenshots/03-home-dark-mode-desktop-2.jpg" width="600" alt="Dark-mode board preview, &quot;The next flights, at a glance&quot;: the &quot;Demonstration data&quot; note, &quot;Sunday, 22 November&quot;, &quot;Updated 09:20&quot; and eight departures, from SQ 138 to Singapore on Final call to FY 2314 to Penang, Check-in open."></a></td><td valign="top"><a href="screenshots/03-home-dark-mode-mobile-2.jpg"><img src="screenshots/03-home-dark-mode-mobile-2.jpg" width="220" alt="Dark-mode board preview on the phone: the heading, &quot;Demo · Simulated, not live.&quot;, &quot;Updated 09:20&quot; and the first departure cards, SQ 138 to Singapore on Final call and AK 1288 to Kuala Lumpur, Boarding."></a></td></tr>
</table>

### 04 Airport chooser

Route: `/en`. Then "Choose airport" in the header.

**What the passenger can do:** Pick one of 39 airports by name, city, state or code; KLIA Terminal 1 and Terminal 2 are separate choices. The second view shows a search for "sabah" (7 airports).  
**What to notice:** IATA codes in boxed fixed-width type and terminal badges (T1, T2); main airports first, then domestic airports; the visible focus ring on the search field; "See all 39 airports" at the foot of the dialog, new this round. At 1440 x 900 the "sabah" results run 25 px past the list's scroll area, so the closing line sits partly under that footer (observation 4). On the phone the chooser is a sheet over the page.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/04-airport-chooser-desktop.jpg"><img src="screenshots/04-airport-chooser-desktop.jpg" width="600" alt="Airport chooser dialog over the dimmed home page: &quot;Choose an airport&quot;, the search field with a focus ring, the main airports (KLIA Terminal 1 and Terminal 2, Penang, Kota Kinabalu, Kuching, Langkawi, Subang), the start of &quot;Domestic airports&quot; and &quot;See all 39 airports&quot;."></a></td><td valign="top"><a href="screenshots/04-airport-chooser-mobile.jpg"><img src="screenshots/04-airport-chooser-mobile.jpg" width="220" alt="Airport chooser as a sheet on the phone: the search field, the main airports (KLIA Terminal 1 and 2, Penang, Kota Kinabalu) and &quot;See all 39 airports&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/04-airport-chooser-desktop-2.jpg"><img src="screenshots/04-airport-chooser-desktop-2.jpg" width="600" alt="Airport chooser filtered by &quot;sabah&quot;: &quot;7 airports match&quot;, Kota Kinabalu, Lahad Datu, Sandakan, Tawau, Kudat, Long Pasia and Semporna, then &quot;We remember your airport on this device.&quot; at the foot of the list and &quot;See all 39 airports&quot;."></a></td><td valign="top"><a href="screenshots/04-airport-chooser-mobile-2.jpg"><img src="screenshots/04-airport-chooser-mobile-2.jpg" width="220" alt="Airport chooser filtered by &quot;sabah&quot; on the phone: &quot;7 airports match&quot;, the first five shown (Kota Kinabalu to Kudat), and &quot;See all 39 airports&quot;."></a></td></tr>
</table>

### 05 KLIA overview, Terminal 1

Route: `/en/kul?t=T1`. After choosing "KLIA Terminal 1" in the airport chooser.

**What the passenger can do:** See KLIA with its airport time and terminal choice, search its flights, then use the journey modes, the task tiles and a departures board scoped to Terminal 1.  
**What to notice:** The aerial photograph of KLIA (Yu Chu Chin, CC BY-SA 4.0); the header now reads "KUL T1 KLIA Terminal 1"; the search suggests real examples to try (MH 184, London, Emirates, KUL-MYY); the section bar (Overview to Transit) stays under the header as you scroll. On the phone the photograph pushes the flight search below the first screen (observation 9).

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/05-klia-terminal-1-desktop.jpg"><img src="screenshots/05-klia-terminal-1-desktop.jpg" width="600" alt="KLIA overview, first screen: &quot;International airport · Sepang, Selangor&quot;, &quot;Kuala Lumpur International Airport&quot; over an aerial photograph, airport time 09:20, Terminal 1 selected, the flight search with example chips, and the section bar from Overview to Transit."></a></td><td valign="top"><a href="screenshots/05-klia-terminal-1-mobile.jpg"><img src="screenshots/05-klia-terminal-1-mobile.jpg" width="220" alt="KLIA overview on the phone: the aerial photograph, the airport name, airport time 09:20, Terminal 1 selected and the heading &quot;Find a flight at KLIA&quot; at the foot of the screen."></a></td></tr>
<tr><td valign="top"><a href="screenshots/05-klia-terminal-1-desktop-2.jpg"><img src="screenshots/05-klia-terminal-1-desktop-2.jpg" width="600" alt="KLIA overview, second view: &quot;What do you need at KLIA?&quot; with journey modes and six task tiles, then the departures board for Terminal 1, &quot;Updated 09:20&quot;, with SQ 138 on Final call, OD 1146 Boarding and MH 2434 Delayed (08:55 struck through, now 10:45)."></a></td><td valign="top"><a href="screenshots/05-klia-terminal-1-mobile-2.jpg"><img src="screenshots/05-klia-terminal-1-mobile-2.jpg" width="220" alt="KLIA overview on the phone, second view: &quot;What do you need at KLIA?&quot;, the journey modes, six task tiles in a grid and the top of the Terminal 1 departures board, &quot;Updated 09:20&quot;."></a></td></tr>
</table>

### 06 Flight search, inline results

Route: `/en`. Then type "MH" in the flight search.

**What the passenger can do:** Type a flight number, airline, city or route and get matching flights at once, without leaving the page.  
**What to notice:** "40 flights found", "Reading this as Airline" and a Demo chip; each result shows time, destination, flight number, status, the departure airport's code and gate; under the list, "These flights are simulated. Do not use them to plan travel." and "35 more flights on the full board", then site pages for Malaysia Airlines.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/06-flight-search-desktop.jpg"><img src="screenshots/06-flight-search-desktop.jpg" width="600" alt="Flight search for &quot;MH&quot; on the home page: &quot;40 flights found&quot;, five Malaysia Airlines departures from 09:35 to 10:20 with status chips (Final call, Boarding, Check-in closed, Check-in open), the simulated-data line, and &quot;On the site&quot; with two Malaysia Airlines pages; the &quot;Departing now&quot; card on the right."></a></td><td valign="top"><a href="screenshots/06-flight-search-mobile.jpg"><img src="screenshots/06-flight-search-mobile.jpg" width="220" alt="Flight search for &quot;MH&quot; on the phone: &quot;40 flights found&quot;, &quot;Reading this as Airline&quot;, Demo and Clear, and the first three result cards (MH 2260 on Final call, MH 1695 Boarding, MH 1191 Check-in closed)."></a></td></tr>
</table>

### 07 Departures board

Route: `/en/kul/flights?dir=d`

**What the passenger can do:** Read KLIA departures grouped by hour, filter by status or terminal, search the board, save a flight, or pause the live updates.  
**What to notice:** The airport bar (KUL KLIA, airport time, terminal chips) and the section bar; status filters with counts; the "Demonstration data" note on the board; the board's window ("09:11 to 15:21"), "Updated 09:21" and "Pause live updates"; changed times shown with the old time struck through (MH 2434, 08:55 to 10:45; SQ 138, 09:00 to 09:40). On the phone the board becomes cards under sticky hour headings.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/07-departures-board-desktop.jpg"><img src="screenshots/07-departures-board-desktop.jpg" width="600" alt="KLIA Flights page, first screen: Departures selected, the board search, status filters (Scheduled 34, Check-in 9, Boarding 6, Delayed 4, Departed 1), the Demonstration data note and the first departures from 08:00 and 09:00."></a></td><td valign="top"><a href="screenshots/07-departures-board-mobile.jpg"><img src="screenshots/07-departures-board-mobile.jpg" width="220" alt="KLIA Flights page on the phone: the airport bar with &quot;Sections&quot;, Departures and Arrivals, the board search, status filters, &quot;Demo · Simulated, not live.&quot;, &quot;09:10 to 15:20&quot;, &quot;Updated 09:20&quot;, &quot;Show earlier flights&quot; and &quot;From 08:00 · 1 flight&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/07-departures-board-desktop-2.jpg"><img src="screenshots/07-departures-board-desktop-2.jpg" width="600" alt="Departures board scrolled: twelve departures from 08:00 to 10:50 in hour groups, with gates, statuses from Delayed and Gate closed to Check-in open, and a save button on each row."></a></td><td valign="top"><a href="screenshots/07-departures-board-mobile-2.jpg"><img src="screenshots/07-departures-board-mobile-2.jpg" width="220" alt="Departures board on the phone, scrolled: the &quot;From 09:00 · 6 flights&quot; heading and cards for SQ 138 (Final call), OD 1420 and OD 1211 (Gate closed), AK 6556 and OD 1146 (Boarding), and the top of AK 3938."></a></td></tr>
</table>

### 08 Flight detail and journey timeline

Route: `/en/kul/flights/mh2626-20261122-d`

**What the passenger can do:** See one flight's status, terminal, gate, boarding and gate-closing times and check-in rows; save, follow, share or add it to a calendar; then follow a timeline of what to do and when.  
**What to notice:** "Your next step" answers first (check in at Row H, counters 1-18; check-in closes 09:50; gate G6; boarding 10:05); the Demonstration data note on the status card; on the timeline, the current step marked "Now" with its Demo label, and the facts under it labelled Official; queue estimates are labelled Demo and immigration "Status not available".

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/08-flight-detail-desktop.jpg"><img src="screenshots/08-flight-detail-desktop.jpg" width="600" alt="Flight page for MH 2626 to Singapore: the &quot;Your next step&quot; card, the Demonstration data note, the status card (Check-in open, KUL to SIN, 10:50, Terminal 1, gate G6, boarding from 10:05, gate closes 10:35, check-in Row H and D, Boeing 737-800), &quot;Updated 09:21&quot;, and the Save flight, Follow, Share, Add to calendar and My needs buttons."></a></td><td valign="top"><a href="screenshots/08-flight-detail-mobile.jpg"><img src="screenshots/08-flight-detail-mobile.jpg" width="220" alt="Flight page on the phone: MH 2626 to Singapore, the &quot;Your next step&quot; card with &quot;See this step&quot;, Fast Track and booking-site links, and the top of the flight status card, &quot;Updated 09:20&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/08-flight-detail-desktop-2.jpg"><img src="screenshots/08-flight-detail-desktop-2.jpg" width="600" alt="Flight page timeline: &quot;Arrive at the airport by 07:50&quot; (Estimated), the current step &quot;Check in and drop your bags&quot; marked Now with two Official facts, the next step through immigration and security with Demo queue estimates, and &quot;If your flight is delayed or cancelled&quot; beside it."></a></td><td valign="top"><a href="screenshots/08-flight-detail-mobile-2.jpg"><img src="screenshots/08-flight-detail-mobile-2.jpg" width="220" alt="Flight page timeline on the phone: the step marked Now, &quot;Check in and drop your bags&quot; (Demo), with &quot;Check-in is on Level 5&quot; and &quot;Malaysia Airlines check-in rows&quot;, both Official."></a></td></tr>
</table>

### 09 My journey: saved flight and parking note

Route: `/en/journey`. After "Save flight" on the flight page (journey 08) and "Note where you parked" (level 3, bay B 14).

**What the passenger can do:** See saved flights with the next step and the time it is due, set "My needs", read the steps for the flight, and keep a note of where the car is parked.  
**What to notice:** The saved flight card ("Check-in closes 09:50", "Now: Check in and drop your bags"); the Demonstration data note; the parking note "Level 3, Zone or bay B 14, Saved 22 Nov, 09:20" with a link to Parking at KLIA; "Saved places" is empty and says where its entries come from. Everything here stays in the browser.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/09-my-journey-desktop.jpg"><img src="screenshots/09-my-journey-desktop.jpg" width="600" alt="My journey: one saved flight, MH 2626 to Singapore, with check-in closing at 09:50, &quot;Updated 09:20&quot;, the My needs card, and &quot;Steps for MH 2626 to Singapore&quot; starting with &quot;Go to KLIA Terminal 1&quot;."></a></td><td valign="top"><a href="screenshots/09-my-journey-mobile.jpg"><img src="screenshots/09-my-journey-mobile.jpg" width="220" alt="My journey on the phone: &quot;Saved flights&quot;, &quot;Updated 09:20&quot;, the demo note and the saved flight card, MH 2626 to Singapore, check-in closes 09:50."></a></td></tr>
<tr><td valign="top"><a href="screenshots/09-my-journey-desktop-2.jpg"><img src="screenshots/09-my-journey-desktop-2.jpg" width="600" alt="My journey, second view: the &quot;Browse food and shops&quot; and &quot;Find facilities&quot; links, the last steps (board from 10:05, departs at 10:50), &quot;Sources for this section (9)&quot;, the &quot;Where I parked&quot; card for KLIA, level 3, bay B 14, saved 22 Nov 09:20, and the empty &quot;Saved places&quot; card."></a></td><td valign="top"><a href="screenshots/09-my-journey-mobile-2.jpg"><img src="screenshots/09-my-journey-mobile-2.jpg" width="220" alt="My journey on the phone, second view: &quot;Where I parked&quot;, KLIA, level 3, bay B 14, saved 22 Nov 09:20, then &quot;Saved places&quot; and &quot;Clear my journey&quot;."></a></td></tr>
</table>

### 10 Terminal map: route to a gate

Route: `/en/kul/map?from=l5-kerb&to=g-gates-c`

**What the passenger can do:** Plan a route inside KLIA Terminal 1 from the departures drop-off to the C gates, with a step-free option, and follow it step by step on a schematic map.  
**What to notice:** "Schematic demonstration map, not a floor plan" on the map; dashed circles mark illustrative positions; each step gives the level, the distance and the time, and the Aerotrain step says that waiting time is not included; "The route continues: To Gates" hands over to the next level.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/10-terminal-map-route-desktop.jpg"><img src="screenshots/10-terminal-map-route-desktop.jpg" width="600" alt="Terminal map: &quot;KLIA Terminal 1: 4 levels · 39 places&quot;, the Directions panel from Departures drop-off (Level 5) to Gates C with a step-free toggle, and the Level 5 map with the route drawn to Immigration and security."></a></td><td valign="top"><a href="screenshots/10-terminal-map-route-mobile.jpg"><img src="screenshots/10-terminal-map-route-mobile.jpg" width="220" alt="Terminal map on the phone: the place search, the level tabs, the schematic-map label and the top of the Level 5 map with the route."></a></td></tr>
<tr><td valign="top"><a href="screenshots/10-terminal-map-route-desktop-2.jpg"><img src="screenshots/10-terminal-map-route-desktop-2.jpg" width="600" alt="Terminal map, second view: &quot;Step by step&quot; from Departures drop-off to Gates C, each step with level, distance and time (the last, &quot;Arrive at Gates C&quot;, at the foot of the screen), beside the map, &quot;The route continues: To Gates&quot; and the legend."></a></td><td valign="top"><a href="screenshots/10-terminal-map-route-mobile-2.jpg"><img src="screenshots/10-terminal-map-route-mobile-2.jpg" width="220" alt="Terminal map on the phone, second view: &quot;Step by step&quot;, the first five steps from Departures drop-off to the Aerotrain."></a></td></tr>
</table>

### 11 Facilities filtered to prayer rooms

Route: `/en/kul/facilities?cat=prayer-room`

**What the passenger can do:** Find facilities at KLIA by type and terminal; here, prayer rooms (surau).  
**What to notice:** Under a photograph of the Terminal 1 roof columns, "Most looked for" says plainly which answers are missing ("Toilets: Not published yet: ask at an information counter"); the prayer-room card is labelled Official but says the locations and levels are not verified in this prototype, and lists what is not published; types with nothing published carry a dashed circle in the filters.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/11-facilities-prayer-rooms-desktop.jpg"><img src="screenshots/11-facilities-prayer-rooms-desktop.jpg" width="600" alt="Facilities at KLIA: a photograph band of the terminal&#x27;s roof columns, the heading and intro, the &quot;Most looked for&quot; card (prayer room, accessibility and assistance, toilets, nursing and baby care room, information counter) and &quot;1 facility: Prayer room (surau)&quot;."></a></td><td valign="top"><a href="screenshots/11-facilities-prayer-rooms-mobile.jpg"><img src="screenshots/11-facilities-prayer-rooms-mobile.jpg" width="220" alt="Facilities on the phone: the heading, the Terminal map button, the photograph and the top of &quot;Most looked for&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/11-facilities-prayer-rooms-desktop-2.jpg"><img src="screenshots/11-facilities-prayer-rooms-desktop-2.jpg" width="600" alt="Facilities, second view: the type filters with &quot;Prayer room (surau)&quot; selected, and the card &quot;Prayer rooms (surau)&quot;, Official, Terminal 1, with &quot;Not published: Location, Level, Opening hours and Accessibility&quot;, &quot;Show on map&quot; and &quot;As of 16 Nov 2026&quot;."></a></td><td valign="top"><a href="screenshots/11-facilities-prayer-rooms-mobile-2.jpg"><img src="screenshots/11-facilities-prayer-rooms-mobile-2.jpg" width="220" alt="Facilities on the phone, second view: &quot;Prayer room (surau)&quot; and its card, Official, with what is not published, &quot;Show on map&quot; and &quot;Sources for this section (1)&quot;."></a></td></tr>
</table>

### 12 Transport planner to KL Sentral

Route: `/en/kul/transport`

**What the passenger can do:** Compare every way between KLIA and KL Sentral by price, time, effort or step-free access, as cards or a table.  
**What to notice:** A photograph band of KLIA Terminal 1's roofline (Pangalau, CC BY-SA 4.0); the KLIA Ekspres option card carries its own photograph of the train, the only option with one; "Published fares to KL Sentral" answers first (RM 55, 28 min, "Today, until 31 Dec 2026", "RM 65 from 1 Jan 2027"); the taxi-touting warning comes before any option; "Estimated unless marked otherwise"; step-free access "not confirmed" where no source says so.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/12-transport-kl-sentral-desktop.jpg"><img src="screenshots/12-transport-kl-sentral-desktop.jpg" width="600" alt="Transport to and from KLIA: a band of KLIA Terminal 1&#x27;s roofline, the heading, &quot;Changing terminals&quot; and &quot;Driving? See parking&quot;, the &quot;Published fares to KL Sentral&quot; card (KLIA Ekspres, RM 55, 28 min) and the start of the warning &quot;Book taxis only at the coupon counters; ignore anyone offering a ride&quot;."></a></td><td valign="top"><a href="screenshots/12-transport-kl-sentral-mobile.jpg"><img src="screenshots/12-transport-kl-sentral-mobile.jpg" width="220" alt="Transport on the phone: the heading, the Terminal 1 roofline photograph and the &quot;Published fares to KL Sentral&quot; card, RM 55, journey 28 min."></a></td></tr>
<tr><td valign="top"><a href="screenshots/12-transport-kl-sentral-desktop-2.jpg"><img src="screenshots/12-transport-kl-sentral-desktop-2.jpg" width="600" alt="&quot;Compare your options&quot;: KL Sentral chosen, &quot;Lowest price&quot; selected, &quot;4 options for KL Sentral, by lowest price.&quot; and the first option, KLIA Ekspres, with a photograph of the train, RM 55 and 28 min, &quot;Applies today · Until 31 December 2026&quot; and &quot;Changes to RM 65 on 1 January 2027&quot;."></a></td><td valign="top"><a href="screenshots/12-transport-kl-sentral-mobile-2.jpg"><img src="screenshots/12-transport-kl-sentral-mobile-2.jpg" width="220" alt="Transport options on the phone: &quot;4 options for KL Sentral, by lowest price.&quot;, the Cards and Table switch, &quot;Estimated unless marked otherwise&quot; and the KLIA Ekspres card with its train photograph."></a></td></tr>
</table>

### 13 Parking

Route: `/en/kul/parking`

**What the passenger can do:** See what a stay costs at each car park, estimate a stay for given dates, and note where the car is parked.  
**What to notice:** The lowest daily price is shown as a ceiling ("≤ RM 32 a day", "Estimate: at most, not verified"); the estimator gives "At most RM 32" for one day, explains that hourly rates are not verified, and quotes what the sources say; the date and time fields are the browser's own (observation 14).

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/13-parking-desktop.jpg"><img src="screenshots/13-parking-desktop.jpg" width="600" alt="Parking at KLIA: an aerial photograph band, the heading, &quot;Estimate your stay&quot; and &quot;Where I parked&quot;, the &quot;Lowest daily price we found&quot; card (at most RM 32 a day, Long Term Car Park) with &quot;Book parking online&quot;, and the top of &quot;Prices at a glance&quot;."></a></td><td valign="top"><a href="screenshots/13-parking-mobile.jpg"><img src="screenshots/13-parking-mobile.jpg" width="220" alt="Parking on the phone: the heading, &quot;Estimate your stay&quot; and &quot;Where I parked&quot;, the photograph and &quot;Prices at a glance&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/13-parking-desktop-2.jpg"><img src="screenshots/13-parking-desktop-2.jpg" width="600" alt="&quot;Estimate your stay&quot;: the Long Term Car Park, entry 22 November and exit 23 November at 09:30, &quot;1 day&quot; selected, &quot;Times are airport time, MYT (UTC+8).&quot;, and the estimate &quot;At most RM 32&quot; with what the sources say and a link to the official page."></a></td><td valign="top"><a href="screenshots/13-parking-mobile-2.jpg"><img src="screenshots/13-parking-mobile-2.jpg" width="220" alt="Parking estimate on the phone: &quot;At most RM 32&quot;, length of stay 1 day, why the hourly fee cannot be estimated, and &quot;What our sources say&quot;."></a></td></tr>
</table>

### 14 Shop and dine

Route: `/en/kul/shop-dine`

**What the passenger can do:** Browse shops and food at KLIA by category, terminal and side of security, or by what is near a chosen gate.  
**What to notice:** Only places a named source confirms are listed (8), each with where it is, which side of security, and its label and source; where sources disagree the card says so ("Exact location not confirmed"); "Near your gate" is labelled Estimated.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/14-shop-and-dine-desktop.jpg"><img src="screenshots/14-shop-and-dine-desktop.jpg" width="600" alt="Shops and food at KLIA: a photograph band of nasi lemak, the heading, the Lounges and rest button, &quot;At a glance&quot; (1 place to eat or drink, 7 shops), the search field and the sort control (&quot;Most detail first&quot;)."></a></td><td valign="top"><a href="screenshots/14-shop-and-dine-mobile.jpg"><img src="screenshots/14-shop-and-dine-mobile.jpg" width="220" alt="Shops and food on the phone: the heading, the Lounges and rest button, the nasi lemak photograph and &quot;At a glance&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/14-shop-and-dine-desktop-2.jpg"><img src="screenshots/14-shop-and-dine-desktop-2.jpg" width="600" alt="Shops and food, second view: &quot;Near your gate&quot; and the filters on the left; &quot;Terminal 1 · 6&quot; with cards for Charlotte Tilbury, Eraman Chocolate and Liquor Duty Free, Eraman Duty-Free Mall, PAUL Le Cafe, 7-Eleven CAFe and Kapten Batik, each with its label and source."></a></td><td valign="top"><a href="screenshots/14-shop-and-dine-mobile-2.jpg"><img src="screenshots/14-shop-and-dine-mobile-2.jpg" width="220" alt="Shops and food on the phone, second view: &quot;8 places&quot;, &quot;Terminal 1 · 6&quot;, the Charlotte Tilbury card (&quot;Exact location not confirmed&quot;, Official) and the top of the Eraman Chocolate and Liquor Duty Free card."></a></td></tr>
</table>

### 15 Lounges and rest

Route: `/en/kul/lounges`

**What the passenger can do:** Find lounges, a hotel and rest services at KLIA, grouped by terminal and by side of security.  
**What to notice:** Each card says which side of security it is on; "Open now" comes from a listed 24-hour opening; the text says where the details come from ("Listed by lounge-network directories, not by the operator") and lists what is not published (level, who may use it, price).

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/15-lounges-and-rest-desktop.jpg"><img src="screenshots/15-lounges-and-rest-desktop.jpg" width="600" alt="Lounges at KLIA: a photograph band of a timber roof on white columns (Eugene Ormandy, CC0 1.0), the heading, &quot;At a glance&quot; (6 lounges, 1 hotel, 2 rest services) and &quot;KLIA Terminal 1 · After security 6&quot;."></a></td><td valign="top"><a href="screenshots/15-lounges-and-rest-mobile.jpg"><img src="screenshots/15-lounges-and-rest-mobile.jpg" width="220" alt="Lounges on the phone: the heading, the Shops and food button, the roof photograph and &quot;At a glance&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/15-lounges-and-rest-desktop-2.jpg"><img src="screenshots/15-lounges-and-rest-desktop-2.jpg" width="600" alt="Lounge cards, each headed &quot;After security&quot;: Plaza Premium Lounge (Open now, Contact Pier, International Departures, Level 2, near Gate G, open 24 hours), Plaza Premium First, and the Malaysia Airlines Golden Lounges (Satellite, Regional), labelled Official."></a></td><td valign="top"><a href="screenshots/15-lounges-and-rest-mobile-2.jpg"><img src="screenshots/15-lounges-and-rest-mobile-2.jpg" width="220" alt="Plaza Premium Lounge card on the phone, under &quot;After security&quot;: Open now, where the details come from, location, opening hours and what is not published."></a></td></tr>
</table>

### 16 Transit planner: Terminal 1 to Terminal 2, self-transfer

Route: `/en/kul/transit?from=T1&to=T2&ticket=self&arr=intl&dep=intl&layover=180`

**What the passenger can do:** Describe a connection (arrival terminal, flight types, separate tickets, 3 hours between flights) and get the steps, a time estimate and what to do if it runs late.  
**What to notice:** The verdict "Tight" with "Our estimate 2 h 10 min to 5 h" against "Your time between flights 3 h", labelled Estimated; the self-transfer warning that the second airline does not have to wait; the steps start with leaving the aircraft and clearing immigration, with the Malaysia Digital Arrival Card note labelled Official.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/16-transit-t1-to-t2-desktop.jpg"><img src="screenshots/16-transit-t1-to-t2-desktop.jpg" width="600" alt="Transit and connections at KLIA: a photograph band of a Batik Air jet with a Malaysia Airlines tail behind it, the heading, and the tops of &quot;Plan your connection&quot; and &quot;How much time you need: Tight&quot;."></a></td><td valign="top"><a href="screenshots/16-transit-t1-to-t2-mobile.jpg"><img src="screenshots/16-transit-t1-to-t2-mobile.jpg" width="220" alt="Transit on the phone: the heading, the aircraft photograph and the &quot;Plan your connection&quot; summary, &quot;Tight · Our estimate 2 h 10 min to 5 h; your time 3 h&quot;, with &quot;See the plan&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/16-transit-t1-to-t2-desktop-2.jpg"><img src="screenshots/16-transit-t1-to-t2-desktop-2.jpg" width="600" alt="Transit, second view: the connection form (Terminal 1 to Terminal 2, international, separate tickets, 3 h) beside &quot;You change terminals: leave, travel and check in again&quot; and &quot;Your steps&quot;: 01 Leave the aircraft and 02 Clear immigration, with the Malaysia Digital Arrival Card note (Official)."></a></td><td valign="top"><a href="screenshots/16-transit-t1-to-t2-mobile-2.jpg"><img src="screenshots/16-transit-t1-to-t2-mobile-2.jpg" width="220" alt="&quot;How much time you need&quot; on the phone: Tight, our estimate 2 h 10 min to 5 h, your time 3 h, the separate-tickets warning and &quot;If it is tight: what to do&quot;."></a></td></tr>
</table>

### 17 Accessibility hub

Route: `/en/accessibility`

**What the passenger can do:** Find how to ask for assistance, support for hidden disabilities, accessible facilities, what is not yet published, the site's own settings and its accessibility statement.  
**What to notice:** Jump links to six sections; assistance is split into "Through your airline" and "Through the airport", each labelled Official, and the airport's page is linked but not summarised because its content could not be captured; the Butterfly Effect section separates Official facts from Estimated ones.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/17-accessibility-hub-desktop.jpg"><img src="screenshots/17-accessibility-hub-desktop.jpg" width="600" alt="Assistance and accessibility: the heading, six jump links including &quot;Not published yet&quot; and &quot;Accessibility statement&quot;, the &quot;Ask for assistance&quot; card, and the start of &quot;Through your airline&quot; and &quot;Through the airport&quot;."></a></td><td valign="top"><a href="screenshots/17-accessibility-hub-mobile.jpg"><img src="screenshots/17-accessibility-hub-mobile.jpg" width="220" alt="Accessibility hub on the phone: the heading, the intro and the six jump links."></a></td></tr>
<tr><td valign="top"><a href="screenshots/17-accessibility-hub-desktop-2.jpg"><img src="screenshots/17-accessibility-hub-desktop-2.jpg" width="600" alt="&quot;Hidden disabilities: the Butterfly Effect&quot;: who it is for, registering at an information counter and priority access (Official), beside Calm Rooms and sensory walls labelled Official or Estimated."></a></td><td valign="top"><a href="screenshots/17-accessibility-hub-mobile-2.jpg"><img src="screenshots/17-accessibility-hub-mobile-2.jpg" width="220" alt="&quot;Hidden disabilities: the Butterfly Effect&quot; on the phone: &quot;Read the full guide&quot;, &quot;Who it is for&quot; (Official) and the next step, &quot;Register at an information counter&quot;."></a></td></tr>
</table>

### 18 Guide: flying internationally for the first time

Route: `/en/guides/first-time`

**What the passenger can do:** Read the whole trip in order, with the few rules that catch people out, and jump to a section from "On this page".  
**What to notice:** The photograph hero (an aircraft wing over islands and cloud; Marufish, CC BY-SA 2.0) with "10 steps", "Checked 17 November 2026" and "Applies to: International flights"; every step carries its label (Official, Estimated or Suggestion) and its sources; steps link to the matching page (Check-in and bag drop, the Terminal 1 map).

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/18-guide-first-time-desktop.jpg"><img src="screenshots/18-guide-first-time-desktop.jpg" width="600" alt="Guide &quot;Flying internationally for the first time&quot;: a photograph hero of an aircraft wing above islands, &quot;10 steps&quot;, &quot;Checked 17 November 2026&quot;, then &quot;On this page&quot; and the first step, &quot;Check your passport and visa&quot; (Suggestion)."></a></td><td valign="top"><a href="screenshots/18-guide-first-time-mobile.jpg"><img src="screenshots/18-guide-first-time-mobile.jpg" width="220" alt="Guide on the phone: the photograph hero, the title, the intro, &quot;10 steps&quot;, &quot;Checked 17 November 2026&quot; and &quot;Applies to: International flights&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/18-guide-first-time-desktop-2.jpg"><img src="screenshots/18-guide-first-time-desktop-2.jpg" width="600" alt="&quot;At the airport, in order&quot;: 1 Check in and drop your bags (Estimated), 2 Passport control (Suggestion), 3 Security screening (Official), 4 Find your gate (Official), beside the &quot;On this page&quot; list."></a></td><td valign="top"><a href="screenshots/18-guide-first-time-mobile-2.jpg"><img src="screenshots/18-guide-first-time-mobile-2.jpg" width="220" alt="&quot;At the airport, in order&quot; on the phone: 1 Check in and drop your bags (Estimated) and 2 Passport control (Suggestion)."></a></td></tr>
</table>

### 19 Help centre

Route: `/en/help`

**What the passenger can do:** Search for help, call the published numbers, read common questions, see who handles which problem, and what to do if it is not resolved.  
**What to notice:** The two published phone numbers, each with what it is for ("group line"; "KLIA Terminal 1 and corporate office"); the scam alert beside the common questions; "Who handles what" sends each problem to the right party (mostly the airline) with a label; an airline complaint that is not resolved goes to the Malaysian Aviation Commission (Mavcom).

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/19-help-centre-desktop.jpg"><img src="screenshots/19-help-centre-desktop.jpg" width="600" alt="Help centre: the heading, the &quot;Call Malaysia Airports&quot; card with two numbers, the help search (&quot;Delay, lost item, wheelchair, arrival card&quot;), the first common questions and the scam alert."></a></td><td valign="top"><a href="screenshots/19-help-centre-mobile.jpg"><img src="screenshots/19-help-centre-mobile.jpg" width="220" alt="Help centre on the phone: the heading, the intro and the &quot;Call Malaysia Airports&quot; card with two numbers and &quot;All contacts&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/19-help-centre-desktop-2.jpg"><img src="screenshots/19-help-centre-desktop-2.jpg" width="600" alt="&quot;Who handles what&quot;: problems from a delayed flight to an unresolved airline complaint, each with who handles it and a label, beside &quot;If it is not resolved&quot;: three steps, with the official answer on giving feedback."></a></td><td valign="top"><a href="screenshots/19-help-centre-mobile-2.jpg"><img src="screenshots/19-help-centre-mobile-2.jpg" width="220" alt="&quot;Who handles what&quot; on the phone: delayed or cancelled flight, missing bag and items left on the aircraft, each to &quot;Your airline&quot;."></a></td></tr>
</table>

### 20 Concierge: "How do I get from Terminal 1 to Terminal 2?"

Route: `/en/concierge`. Then ask the question.

**What the passenger can do:** Ask a question in your own words and get an answer put together from the verified content, with labelled cards, sources and links to the planners.  
**What to notice:** "Answers come from our verified content and are put together on this device. Nothing you type is sent or stored."; "Answering for: KLIA Terminal 1"; every card carries its label; the shuttle card says the sources differ on frequency; "Answered on this device · 6 sources" closes the answer. The question field stays at the foot of the conversation, over the answer as it scrolls.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/20-concierge-desktop.jpg"><img src="screenshots/20-concierge-desktop.jpg" width="600" alt="Concierge, top of the page: &quot;Ask the concierge&quot;, the conversation answering for KLIA Terminal 1, the privacy note, the question &quot;How do I get from Terminal 1 to Terminal 2?&quot;, the answer naming the train and the free shuttle bus, the top of the first card, and the guidance legend and &quot;Speak to Malaysia Airports&quot; on the right."></a></td><td valign="top"><a href="screenshots/20-concierge-mobile.jpg"><img src="screenshots/20-concierge-mobile.jpg" width="220" alt="Concierge on the phone: the question bubble, the answer, and the card &quot;Train between Terminal 1 and Terminal 2&quot; (Official, RM 2), with the question field above the tab bar."></a></td></tr>
<tr><td valign="top"><a href="screenshots/20-concierge-desktop-2.jpg"><img src="screenshots/20-concierge-desktop-2.jpg" width="600" alt="Concierge answer, continued: what KLIA Terminal 1 and 2 are, the train and the free shuttle bus (each Official, with &quot;More details&quot;), links to Connections and transit and the Transport planner, and &quot;Answered on this device · 6 sources&quot;."></a></td><td valign="top"><a href="screenshots/20-concierge-mobile-2.jpg"><img src="screenshots/20-concierge-mobile-2.jpg" width="220" alt="Concierge on the phone, second view: the free shuttle bus card (Official, RM 0, &quot;Sources differ&quot; on frequency), &quot;Show 5 more items&quot; and &quot;Answered on this device · 6 sources&quot;."></a></td></tr>
</table>

### 21 Search palette with results

Route: `/en`. Then Ctrl+K (or the search button) and type "MH 2".

**What the passenger can do:** Search the whole site from any page: flights, airlines, places and pages, by keyboard or touch.  
**What to notice:** Flights come first with their status and a Demo chip, then airlines; the matched letters are bold in the airline results, and the first result is highlighted for the keyboard; the footer says "Arrow keys to move, Enter to open, Escape to close" and "Flights are demonstration data". On the phone the palette fills the screen.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/21-search-palette-desktop.jpg"><img src="screenshots/21-search-palette-desktop.jpg" width="600" alt="Search palette over the home page for &quot;MH 2&quot;: four Malaysia Airlines flights with statuses (MH 2806 Delayed, highlighted; MH 2625 En route; MH 2822 Check-in closed; MH 2823 En route) and Demo chips, two airline results and &quot;See all results for &quot;MH 2&quot;&quot;."></a></td><td valign="top"><a href="screenshots/21-search-palette-mobile.jpg"><img src="screenshots/21-search-palette-mobile.jpg" width="220" alt="Search palette full screen on the phone for &quot;MH 2&quot;: four flights with statuses and the two airline results."></a></td></tr>
</table>

### 22 Travel notices

Route: `/en/notices`

**What the passenger can do:** Read advisories and operational notices for every airport, filtered by airport and severity, with their dates and sources.  
**What to notice:** The "Notice status" summary (5 in effect now, 1 coming up, 0 ended); each notice shows its severity, airport, dates and a status chip ("Coming up" for the Aerotrain closure from 28 November, on the gallery's clock). On the phone the first screen holds the title, the summary and the airport filter; the list starts below it.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/22-notices-desktop.jpg"><img src="screenshots/22-notices-desktop.jpg" width="600" alt="Travel notices: the heading, the &quot;Notice status&quot; card (5, 1, 0), airport and severity filters, and the first three notices: the KLIA Aerotrain closure (Coming up), Sabah&#x27;s immigration check and Sarawak&#x27;s identity documents (In effect now)."></a></td><td valign="top"><a href="screenshots/22-notices-mobile.jpg"><img src="screenshots/22-notices-mobile.jpg" width="220" alt="Travel notices on the phone: the heading, the intro, the &quot;Notice status&quot; summary (5 in effect now, 1 coming up, 0 ended) and the airport filter."></a></td></tr>
</table>

### 23 Corporate home

Route: `/en/corporate`

**What the passenger can do:** Learn who runs Malaysia's airports, the network's figures with their sources and dates, and where to go for business, careers, media and governance.  
**What to notice:** Its own section bar with "Passenger site" to go back; the aerial photograph of KLIA; each figure carries its label, date and sources ("39 airports, Official, as of 20 January 2026"; "104.4 million passengers in 2025, up 11.2% on 2024").

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/23-corporate-home-desktop.jpg"><img src="screenshots/23-corporate-home-desktop.jpg" width="600" alt="Corporate home: the corporate section bar, the heading &quot;The company that runs Malaysia&#x27;s airports&quot; over an aerial photograph of KLIA, and the start of &quot;The network in 2025&quot;."></a></td><td valign="top"><a href="screenshots/23-corporate-home-mobile.jpg"><img src="screenshots/23-corporate-home-mobile.jpg" width="220" alt="Corporate home on the phone: &quot;Corporate&quot; with &quot;Passenger site&quot;, the sections menu, and the heading and intro over the photograph."></a></td></tr>
<tr><td valign="top"><a href="screenshots/23-corporate-home-desktop-2.jpg"><img src="screenshots/23-corporate-home-desktop-2.jpg" width="600" alt="&quot;Explore the company&quot;: eight cards, About, Our airports, Business with us, Sustainability, Careers, Media centre, Governance and Contact."></a></td><td valign="top"><a href="screenshots/23-corporate-home-mobile-2.jpg"><img src="screenshots/23-corporate-home-mobile-2.jpg" width="220" alt="&quot;The network in 2025&quot; on the phone: 39 airports operated in Malaysia (Official, as of 20 January 2026, 2 sources) and 104.4 million passengers in 2025, up 11.2% on 2024."></a></td></tr>
</table>

### 24 About this prototype

Route: `/en/about-this-prototype`

**What the passenger can do:** Read what this site is and is not, which data is real and which is simulated, how facts were sourced, and what a production service would need.  
**What to notice:** The "Real and demonstration data" table is the key to every other screen in this gallery: verified airport, facilities and corporate facts; demonstration flights, gates, times, wait times, car park availability, maps and alerts; concierge answers grounded in the verified content.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/24-about-this-prototype-desktop.jpg"><img src="screenshots/24-about-this-prototype-desktop.jpg" width="600" alt="About this prototype: the heading, seven jump links, and &quot;What this is, and what it is not&quot;, with &quot;It is&quot; and &quot;It is not&quot; cards."></a></td><td valign="top"><a href="screenshots/24-about-this-prototype-mobile.jpg"><img src="screenshots/24-about-this-prototype-mobile.jpg" width="220" alt="About this prototype on the phone: the heading, the intro and the jump links."></a></td></tr>
<tr><td valign="top"><a href="screenshots/24-about-this-prototype-desktop-2.jpg"><img src="screenshots/24-about-this-prototype-desktop-2.jpg" width="600" alt="&quot;Real and demonstration data&quot;: eight areas, each with its status (Verified, with sources; Verified where published; Demonstration data; Grounded in the verified content) and how you can tell."></a></td><td valign="top"><a href="screenshots/24-about-this-prototype-mobile-2.jpg"><img src="screenshots/24-about-this-prototype-mobile-2.jpg" width="220" alt="&quot;Real and demonstration data&quot; on the phone: the first five areas with their status chips; &quot;Verified where published&quot; runs to the right edge of the screen (observation 5)."></a></td></tr>
</table>

### 25 Directory-only airport: Ipoh

Route: `/en/iph`

**What the passenger can do:** See Ipoh's airport time, search its flights and open its board. The section bar now lists all nine sections: Overview and Flights are solid, and the seven Ipoh does not have yet are dashed and open coming-soon pages (journey 28 shows one). Only the Flights task is offered.  
**What to notice:** The board preview marks the next day's departure: the third row, TR 444 at 09:25, carries "Tomorrow" (on the phone that row is below the tab bar; observation 12). Gates show "–" because none is published. The hero photograph is the same as the first-time guide's (journey 18; observation 10).

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/25-directory-only-airport-ipoh-desktop.jpg"><img src="screenshots/25-directory-only-airport-ipoh-desktop.jpg" width="600" alt="Sultan Azlan Shah Airport, Ipoh: &quot;Domestic airport · Ipoh, Perak&quot;, airport time 09:26, the flight search with example chips (AK 5068, Singapore, Scoot, IPH-JHB), the section bar with Overview and Flights solid and the other seven dashed, and &quot;At a glance&quot;."></a></td><td valign="top"><a href="screenshots/25-directory-only-airport-ipoh-mobile.jpg"><img src="screenshots/25-directory-only-airport-ipoh-mobile.jpg" width="220" alt="Ipoh on the phone: the photograph, the airport name, airport time 09:26 and the top of &quot;Find a flight at Ipoh&quot;."></a></td></tr>
<tr><td valign="top"><a href="screenshots/25-directory-only-airport-ipoh-desktop-2.jpg"><img src="screenshots/25-directory-only-airport-ipoh-desktop-2.jpg" width="600" alt="&quot;What do you need at Ipoh?&quot;: journey modes, a single Flights task, and a three-flight board preview, &quot;Updated 09:26&quot;: AK 5068 to Johor Bahru at 10:45 (Check-in open), TR 446 to Singapore at 15:30, and TR 444 to Singapore at 09:25 marked &quot;Tomorrow&quot;."></a></td><td valign="top"><a href="screenshots/25-directory-only-airport-ipoh-mobile-2.jpg"><img src="screenshots/25-directory-only-airport-ipoh-mobile-2.jpg" width="220" alt="&quot;What do you need at Ipoh?&quot; on the phone: journey modes, the Flights task and the top of the departures preview, &quot;Updated 09:26&quot;, with AK 5068 to Johor Bahru at 10:45."></a></td></tr>
</table>

### 26 Designed 404

Route: `/en/no-such-page`

**What the passenger can do:** Recover from a wrong address: back to home, search the site, or all airports.  
**What to notice:** The page answers with a 404 status over the KLIA roof-line drawing; on desktop the footer below it is in view, with the Malaysia Airports logo, "What this prototype is", the link columns and the official contacts.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/26-not-found-desktop.jpg"><img src="screenshots/26-not-found-desktop.jpg" width="600" alt="404 page: &quot;Page not found&quot;, &quot;The page may have moved. Try a search or go back to the home page.&quot;, three buttons (Back to home, Search the site, All airports), and the footer with the logo, &quot;Your journey, beautifully connected.&quot;, &quot;What this prototype is&quot;, the Passengers, Company and Transparency and legal columns and the official contacts."></a></td><td valign="top"><a href="screenshots/26-not-found-mobile.jpg"><img src="screenshots/26-not-found-mobile.jpg" width="220" alt="404 page on the phone: &quot;Page not found&quot;, the Back to home, Search the site and All airports buttons, and the top of the footer with the logo."></a></td></tr>
</table>

### 27 Offline page

Route: `/en/offline`. Then lose the connection. Captured with the real clock (pages stamped "Saved 5 Dec, 20:15" on desktop and "20:14" on the phone, Kuala Lumpur time): the service worker stamps saved pages with the device's real clock, which the capture's clock setting does not reach.

**What the passenger can do:** See the connection state, which pages are saved on this device and when, what works without a connection and what needs one, and remove saved pages.  
**What to notice:** The notice "You are offline: showing saved information" agrees with the status card ("You are offline. Pages you open are saved on this device for offline use."). The notice stays fixed at the foot of the screen while offline, so it is in every view of this journey and covers part of the content behind it (observation 13). "Saved pages stay in this browser only. Nothing about them is sent to anyone."

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/27-offline-desktop.jpg"><img src="screenshots/27-offline-desktop.jpg" width="600" alt="Offline access: the heading and intro, the &quot;Your connection: You are offline&quot; card, &quot;What works without a connection&quot;, &quot;Saved on this device&quot; with two saved pages stamped &quot;Saved 5 Dec, 20:15&quot;, and the offline notice over the saved list and &quot;What needs a connection&quot;."></a></td><td valign="top"><a href="screenshots/27-offline-mobile.jpg"><img src="screenshots/27-offline-mobile.jpg" width="220" alt="Offline access on the phone, scrolled a little: the heading, the intro and the &quot;You are offline&quot; card, with the offline notice below it."></a></td></tr>
<tr><td valign="top"></td><td valign="top"><a href="screenshots/27-offline-mobile-2.jpg"><img src="screenshots/27-offline-mobile-2.jpg" width="220" alt="&quot;Saved on this device&quot; on the phone: two saved pages stamped &quot;Saved 5 Dec, 20:14&quot;, &quot;Remove saved pages&quot;, the privacy line, and the offline notice."></a></td></tr>
</table>

### 28 Coming-soon page: parking at Kuching

Route: `/en/kch/parking`. New this round. Kuching has no parking content yet; every airport and section without content now has a coming-soon page at its real address (538 in English and Malay) instead of a 404.

**What the passenger can do:** Land on a section an airport does not have yet and still get a page: what it will show when it is ready, what is already ready for Kuching, and where the same page is ready at other airports, nearest first. "What is ready now" and "Where to check today" jump down the page.  
**What to notice:** The gold "Coming soon" pill and the kicker "International airport · Kuching, Sarawak" over a photograph of the Sarawak State Legislative Assembly building (CEphoto, Uwe Aranas, CC BY-SA 4.0), with a line saying the photograph is illustrative; "Not here yet" under the hero links to what this prototype has not verified; the section bar marks Parking as current and dashes the seven sections Kuching does not have, Transit included (observation 7); "What this page will show" lists four items; "Ready now for Kuching" offers the overview, flights (labelled Demonstration data) and transit basics; "Where this page is ready" shows parking at Kota Kinabalu, KLIA and Penang. On the phone the photograph sits clear above the text.

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/28-coming-soon-kuching-parking-desktop.jpg"><img src="screenshots/28-coming-soon-kuching-parking-desktop.jpg" width="600" alt="Coming-soon page for parking at Kuching, first screen: the airport bar (KCH Kuching, time 09:23), the section bar with Parking current and seven sections dashed, the &quot;Coming soon&quot; pill, &quot;Parking at Kuching&quot;, &quot;This page is on its way. Here is what it will show when it is ready, and what you can already use for Kuching.&quot;, the &quot;What is ready now&quot; and &quot;Where to check today&quot; buttons over a photograph of the Sarawak State Legislative Assembly building, and the &quot;Not here yet&quot; line."></a></td><td valign="top"><a href="screenshots/28-coming-soon-kuching-parking-mobile.jpg"><img src="screenshots/28-coming-soon-kuching-parking-mobile.jpg" width="220" alt="Coming-soon page on the phone: the airport bar (KCH Kuching 09:22, Sections), the photograph of the Assembly building, the &quot;Coming soon&quot; pill, &quot;International airport, Kuching, Sarawak&quot;, &quot;Parking at Kuching&quot; and the start of the intro."></a></td></tr>
<tr><td valign="top"><a href="screenshots/28-coming-soon-kuching-parking-desktop-2.jpg"><img src="screenshots/28-coming-soon-kuching-parking-desktop-2.jpg" width="600" alt="Coming-soon page, second view: &quot;What this page will show&quot; on a dark card with a line drawing and four numbered items (01 Car parks, 02 Rates and a calculator, 03 Paying and booking, 04 Accessible bays and charging), then the heading &quot;Ready now for Kuching&quot;."></a></td><td valign="top"><a href="screenshots/28-coming-soon-kuching-parking-mobile-2.jpg"><img src="screenshots/28-coming-soon-kuching-parking-mobile-2.jpg" width="220" alt="&quot;What this page will show&quot; on the phone: &quot;Every detail will come from a named, first-hand source, as on the pages that are ready today.&quot; and the items 01 Car parks, 02 Rates and a calculator and 03 Paying and booking."></a></td></tr>
<tr><td valign="top"><a href="screenshots/28-coming-soon-kuching-parking-desktop-3.jpg"><img src="screenshots/28-coming-soon-kuching-parking-desktop-3.jpg" width="600" alt="Coming-soon page, third view: &quot;Ready now for Kuching&quot; with three cards (Airport overview; Flights, labelled Demonstration data; Transit), and &quot;Where this page is ready&quot; with photograph cards for parking at Kota Kinabalu, KLIA and Penang, nearest first."></a></td><td valign="top"><a href="screenshots/28-coming-soon-kuching-parking-mobile-3.jpg"><img src="screenshots/28-coming-soon-kuching-parking-mobile-3.jpg" width="220" alt="&quot;Ready now for Kuching&quot; on the phone: the Airport overview, Flights (Demonstration data) and Transit cards."></a></td></tr>
</table>

### 29 Network page: transport and parking

Route: `/en/transport`. New this round: one of seven network pages, each a service across all airports.

**What the passenger can do:** Start from a service rather than an airport: choose an airport to go straight to its transport page (or its coming-soon page), open one of the three airports that have the page in full, or find any of the other 36 on the map and in the lists.  
**What to notice:** The hero photograph of KLIA Terminal 1's roofline (Pangalau, CC BY-SA 4.0) with "Choose your airport" and "We will take you straight there, or to its coming-soon page."; "3 airports have this in full today" (KLIA, Penang, Kota Kinabalu), each with Transport and Parking links; "36 airports are coming soon", grouped Peninsular Malaysia and Sabah, Sarawak and Labuan, beside the map with the three ready airports lit and the others dimmed. The map is small beside the long lists, and the dimmed codes are faint (observation 2).

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/29-network-page-transport-and-parking-desktop.jpg"><img src="screenshots/29-network-page-transport-and-parking-desktop.jpg" width="600" alt="Network page &quot;Transport and parking&quot;, first screen: &quot;Across Malaysia Airports&quot;, the heading, &quot;Every way to and from the airport, and where to park, airport by airport.&quot;, the &quot;Choose your airport&quot; field over the photograph of KLIA Terminal 1&#x27;s roofline, then &quot;Ready now: 3 airports have this in full today.&quot;"></a></td><td valign="top"><a href="screenshots/29-network-page-transport-and-parking-mobile.jpg"><img src="screenshots/29-network-page-transport-and-parking-mobile.jpg" width="220" alt="Network page on the phone: the roofline photograph, &quot;Across Malaysia Airports&quot;, &quot;Transport and parking&quot;, the intro and the &quot;Choose your airport&quot; field."></a></td></tr>
<tr><td valign="top"><a href="screenshots/29-network-page-transport-and-parking-desktop-2.jpg"><img src="screenshots/29-network-page-transport-and-parking-desktop-2.jpg" width="600" alt="Network page, second view: photograph cards for KLIA, Penang and Kota Kinabalu with Transport and Parking links, then the top of &quot;36 airports are coming soon&quot; with its legend (Ready now; Coming soon, dimmed), the two map panels and the first Peninsular Malaysia airports."></a></td><td valign="top"><a href="screenshots/29-network-page-transport-and-parking-mobile-2.jpg"><img src="screenshots/29-network-page-transport-and-parking-mobile-2.jpg" width="220" alt="&quot;3 airports have this in full today.&quot; on the phone: the KLIA card with Transport and Parking links and the top of the Penang card."></a></td></tr>
<tr><td valign="top"><a href="screenshots/29-network-page-transport-and-parking-desktop-3.jpg"><img src="screenshots/29-network-page-transport-and-parking-desktop-3.jpg" width="600" alt="Network page, third view: &quot;36 airports are coming soon&quot;: the map of Peninsular Malaysia (PEN and KUL lit, LGK dimmed) and of Sabah, Sarawak and Labuan (BKI lit, KCH dimmed) with the coastline note, beside the lists: eleven Peninsular airports from Langkawi to Tioman, then Sabah, Sarawak and Labuan from Kuching on."></a></td><td valign="top"><a href="screenshots/29-network-page-transport-and-parking-mobile-3.jpg"><img src="screenshots/29-network-page-transport-and-parking-mobile-3.jpg" width="220" alt="&quot;36 airports are coming soon&quot; on the phone: &quot;Each link shows what its page will hold.&quot;, the legend and the Peninsular Malaysia panel with LGK dimmed and PEN and KUL lit."></a></td></tr>
</table>

### 30 Malaysia map close-up

Route: `/en/airports`. New this round. The all-airports directory, scrolled to its network map; the second desktop image is a close-up of the Sabah, Sarawak and Labuan panel at twice the size (1,428 x 1,004 pixels, not downscaled).

**What the passenger can do:** See where Malaysia Airports' airports are, international airports, domestic airports and STOLports, on a two-panel map, then start with KLIA Terminal 1 or Terminal 2 or browse the directory below.  
**What to notice:** The smoother coastlines asked for this round (Natural Earth 1:10m, public domain); three marker shapes (gold for international airports, rings for domestic airports, diamonds for STOLports); lines join KUL to the other international airports and the note says they are not flight routes ("Airport positions are rounded … Not for navigation."). The close-up shows Borneo's codes at a size that can be read. On the phone each panel fills the width and only the international airports carry codes (observation 3).

<table>
<tr><th>Desktop, 1440 x 900</th><th>Phone, iPhone 14 profile, 390 x 664</th></tr>
<tr><td valign="top"><a href="screenshots/30-network-map-desktop.jpg"><img src="screenshots/30-network-map-desktop.jpg" width="600" alt="All airports page, scrolled to the network map: the Peninsular Malaysia panel and the wider Sabah, Sarawak and Labuan panel, airports marked with their codes, lines from KUL to LGK, PEN, BKI and KCH, the legend and the coastline note, then &quot;Start with&quot; KLIA Terminal 1 and KLIA Terminal 2."></a></td><td valign="top"><a href="screenshots/30-network-map-mobile.jpg"><img src="screenshots/30-network-map-mobile.jpg" width="220" alt="Network map on the phone: the Peninsular Malaysia panel with LGK, PEN and KUL labelled and the other airports as unlabelled markers, and the top of the Sabah, Sarawak and Labuan panel with BKI."></a></td></tr>
<tr><td valign="top"><a href="screenshots/30-network-map-desktop-2.jpg"><img src="screenshots/30-network-map-desktop-2.jpg" width="600" alt="Close-up of the Sabah, Sarawak and Labuan panel at twice the size: Borneo&#x27;s coast with KCH in gold in the south-west, BKI in gold on Sabah&#x27;s west coast, KUD in the north, SDK, LDU, TWU and SMM in the east, and the Sarawak interior from SBW and BTU to MZV, BKM and BBN; domestic airports as rings, STOLports as diamonds, and the two lines from KUL arriving at KCH and BKI."></a></td><td valign="top"><a href="screenshots/30-network-map-mobile-2.jpg"><img src="screenshots/30-network-map-mobile-2.jpg" width="220" alt="The Sabah, Sarawak and Labuan panel on the phone, with only BKI and KCH labelled, then the legend (International airport, Domestic airport, STOLport, Line from the KUL hub), the coastline note and &quot;Start with: KLIA Terminal 1&quot;."></a></td></tr>
</table>

## How the screens were captured

- **Build and server.** Round ten's build 2 (`BeITRI65XRuMfqh-GxKur`), already in `.next` and not rebuilt, served with `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3401` and a clock preload kept outside the repository. No file under `src/`, `e2e/`, `scripts/` or the configuration was changed, and no git command was run. The server's local data folder (`.data`), created during the capture, was deleted afterwards. The capture script is a revised copy of round nine's, kept in session scratch.
- **Clock.** The demonstration feed works out flight statuses on the server's clock, and each page reads the browser's. The capture ran at about 20:10 on 5 December, Kuala Lumpur time; to keep the screens comparable with round nine's, the server process was started with a preload that moves its clock to Sunday 22 November 2026, 09:20 Kuala Lumpur time (the clock keeps running), and each page's clock was set to the same moment when it opened. The flight page's address carries the date, so journey 08's route is `mh2626-20261122-d`. The capture ran in two server sessions: all 117 images from 09:20 to about 09:24, desktop and phone in parallel; then, after a restart, the retakes listed under "Review" from 09:20 to 09:21, and journey 25 at 09:26. Journey 27 is the exception: its service worker stamps saved pages with the device's real clock.
- **Browser.** Playwright 1.63 with Chromium, a fresh context per capture (empty storage), locale en-GB (ms-MY for Bahasa Malaysia), time zone Asia/Kuala_Lumpur, and its own client address in the trusted header so the rate limiter treats each capture as a separate visitor.
- **Motion.** Round ten's motion is CSS only: content rises as it scrolls into view, heroes settle over about 2.4 s, the map draws its markers and lines, board rows turn over, and live dots breathe. Before each screenshot the script waited until every image in view had loaded and no finite animation was still running, and the screenshot was taken with Playwright's `animations: "disabled"`, which finishes finite animations at their last frame and holds repeating ones (the "Coming soon" dot, live rings) at rest. Reduced motion was not switched on, so these are the full-motion pages, at rest.
- **Viewports and files.** Desktop: 1440 x 900 at device scale factor 2, downscaled to 1440 x 900 (Lanczos) and saved as JPEG quality 82. Phone: Playwright's iPhone 14 profile (390 x 664 viewport, scale factor 3, Safari's user agent, touch), run in Chromium, not WebKit; files are 1170 x 1992 at quality 82, as captured. The one exception is journey 30's close-up: a clip of the Sabah, Sarawak and Labuan panel and a 12 px margin (714 x 502 CSS pixels) at scale factor 2, kept at 1,428 x 1,004 and not downscaled, so its codes can be read. Earlier galleries and the end-to-end suite use a Pixel 7 at 390 x 844, so these phone views show 180 px less per screen. Second and third views are scroll positions, not full-page captures; the script scrolls each target heading clear of every full-width sticky bar (header and section bar). The folder holds 117 files, about 19 MB.
- **Review.** Every image was looked at, on contact sheets per journey and at full size where a detail was in doubt, before it was kept. Retaken, with the reason:
  - 01's third desktop view: anchored on "One network", it cut the next section's text at the foot of the screen; it now starts at "Gateways to Kuala Lumpur" and holds the gateway cards and the whole network band;
  - 09's second desktop view: the "Browse food and shops" and "Find facilities" links sat tight under the header; the view now leaves 50 px more room above them;
  - 15's second views, desktop and phone: the tops of the "After security" cards were under the sticky bars; the views now leave 45 px more room above them;
  - 25: at 09:23 Ipoh's preview listed only two flights; taken again at 09:26 it lists three, the third marked "Tomorrow", as in round nine;
  - in trial runs before the full capture: 28's second desktop view cut the first line of the "Ready now" cards (more room is left now), and 30's close-up caught a sliver of the panel's caption (the clip now takes the whole panel).

  Kept, though not perfect: 02's second desktop view, whose Malay status chips are cut off by the product itself (observation 1; no scroll position or time of day in the capture window changes it); 04's second desktop view, whose last list line sits at the foot of its scroll area (observation 4); 24's second phone view (observation 5); and journey 27, where the offline notice is the state being shown and, being fixed to the screen while offline, covers some content in every view (observation 13). No kept image shows a loading state, a development overlay, an empty board or an animation caught mid-way. The focus rings in journeys 04, 06 and 21 are on the field being typed in. The capture logged no page errors and no warnings; the glass header lets the page show faintly through it, which is the design, not a capture fault.

## Observations made while capturing

Each item gives what was seen, then a judgement where one is due. Items 1 to 7 are new with this gallery; 8 to 15 carry over from earlier ones.

1. **The Malay board clips its status chips at 1440 px.** On `/ms` the home's board preview (journey 02, second view) is a table 1,154 px wide inside a card of 1,142 px that clips what overflows (measured at 1440 and at 1280 px), so the status column loses its right end: "Panggilan terakh…", "Menaiki pesawa…", "Daftar masuk di…". The English table is 1,142 px and fits (journey 03). Round nine's image, taken at 09:27, fitted; at 09:20 the first row is SQ 138 with a changed time (09:00 struck through, now 09:40), which appears to widen the table. Judgement: a product defect, small but visible on the Malay home; let the table scroll or the chips wrap, or give the status column a fixed share of the width.
2. **The network pages' map is small, and the dimmed codes are faint.** On the transport and parking network page (journey 29) the map sits beside two long lists of airports, so at 1440 px it is small and leaves an empty area under it, and the codes of airports that are coming soon (LGK, KCH) are drawn dimmed over the navy sea. Judgement: the same as verification's R10-14 items 4 and 5 and the design critique (`docs/design/critique-round10-4.md`): dim the markers, not their codes, and give the map more room.
3. **Phone maps label only the international airports.** At 390 px the network map on the home (journey 01), the directory (journey 30) and the network pages (journey 29) shows codes for LGK, PEN, KUL, BKI and KCH only; the other airports are unlabelled markers. The desktop map and the close-up label every marker. Judgement: a fair choice for legibility on a small screen; the directory's cards below the map name every airport.
4. **The airport chooser's list ends under its footer.** At 1440 x 900 the "sabah" results run 25 px past the dialog's scroll area, so the closing line "We remember your airport on this device." sits partly under the new "See all 39 airports" footer (journey 04). Judgement: a natural scroll position, not a defect; a short scroll shows the line in full.
5. **A status chip at the edge of the phone screen.** On the About page's "Real and demonstration data" table at 390 px, the chip "Verified where published" runs to the right edge of the screen (journey 24, second phone view); round nine's image showed the same. Judgement: minor; the column needs a little more room or the chip a shorter label on a phone.
6. **The home's notice strip now shows Sabah's immigration check.** Round nine's home led with the KLIA Aerotrain closure ("From 28 Nov 2026"); now the strip shows "Flying from Peninsular Malaysia? Sabah has its own immigration check" (journeys 01 to 03), while the notices page still lists the closure as "Coming up" on the gallery's clock (journey 22). Round ten leaves notices that had ended by build time (5 December) out of the home's HTML (verification R10-14, closing round nine's open issue 5), which is consistent with this.
7. **Kuching's Transit tab is dashed although transit basics are ready.** On the Kuching coming-soon page (journey 28) the section bar dashes seven sections, Transit among them, while "Ready now for Kuching" offers a Transit card. The round-ten pages log explains it: Kuching's transit page holds the basics of changing flights, so it is listed under "Ready now" and opens from the tab, but the tab stays "Coming soon" because transit content specific to Kuching is not there. Judgement: accurate, but a visitor may read the two as contradicting each other; a label such as "Transit basics" on the card would help.
8. **The Malay credit pill at 1440 x 900.** On `/ms` the notice strip runs to two lines, so the hero's photo credit sits on the bottom edge of the first screen (journey 02). Judgement: minor; the credit is on the page, but if the licence's credit should be visible on the first screen, the hero needs a few pixels more or the strip one line less.
9. **Photographs push the phone's flight search down.** At 390 x 664 the KLIA and Ipoh overviews show the photograph, the airport name and time, and only the heading of the flight search (journeys 05 and 25); stage one had the search on the first screen (see "Before and after"). The home keeps its search on the first screen (journey 01). Judgement: on these two pages the picture outranks the most common task on a short phone screen; on a 390 x 844 phone it may fit, which was not checked here.
10. **One photograph, two pages.** The first-time guide (journey 18) and Ipoh (journey 25) use the same wing-window photograph. Judgement: acceptable in a prototype; a photograph of Ipoh would make the directory-only airports feel less generic.
11. **No time-zone label in these screens.** The airport time reads "09:20" without "MYT (UTC+8)" because the capture browser was in Malaysia's time zone. Visitors elsewhere see the label, added after hydration, and it is the cause of KLIA's layout shift in verification's open issue 7.
12. **Ipoh on a short phone.** The second phone view of journey 25 ends at the first board row; the "Tomorrow" row is below the tab bar. The desktop view shows it. Judgement: a limit of the 664 px viewport, not a product defect.
13. **The offline notice stays on screen.** While offline the notice "You are offline: showing saved information" stays fixed at the foot of the screen and shows no close control; on desktop it covers part of the saved list and of "What needs a connection" (journey 27). Judgement: worth a look before production; it hides content on the one page meant to explain the offline state.
14. **Native date and time fields.** The parking estimator uses the browser's own controls, which the capture browser drew US-style (11/22/2026, 09:30 AM) despite the en-GB locale. The site does not control this; visitors see their own browser's format.
15. **Carried over from earlier galleries, not re-checked here.** For presenters: statuses follow the server's clock and timelines the browser's, so fix both clocks or neither; from about 22:55 to 05:05 Kuala Lumpur time the KLIA board's window holds no demonstration departures. Fixed in round four, and consistent with these screens: React error #419 on not-found pages (journey 26 logged no page error), next-day flights without a date (journey 25 shows "Tomorrow") and search results that matched only a digit (journey 21 shows flights and the airline only). Fixed in round four and partly in round five: the offline wording when the connection drops before the service worker is ready (journey 27 shows the ready state, so it does not test this). Not re-checked: the second 404 that the language switch's prefetch adds on not-found pages.

## What is prototype-only

- Flights, gates, times, statuses, queue estimates and the board feed are generated by the prototype; nothing is connected to an airport or airline system.
- Terminal maps are schematic, and illustrative positions are marked; they are not floor plans. On the network map, airport positions are rounded and the lines from KUL are not flight routes.
- The photographs are licensed Wikimedia Commons images (Creative Commons licences or public domain, as `docs/design/photography.md` records), credited on each image and on `/en/credits`; they are not Malaysia Airports' own photography. Coming-soon pages say when their photograph is illustrative.
- The Malaysia Airports name and logo are used at the client's request for this private concept presentation; the logo is traced to vector from the file on malaysiaairports.com.my and is credited, as Malaysia Airports Holdings Berhad's trademark, in the footer and on `/en/credits`.
- Coming-soon pages describe what a page will show; they hold no facts about the airport until a first-hand source has been checked.
- Concierge answers shown here were put together in the browser from the verified content; answers about a flight read the same demonstration feed as the board, so they are simulated too. The optional AI-wording mode needs a model API key on the server and was not used.
- My journey, the parking note, saved pages and settings live only in the browser that made them.
- No booking, payment or account features exist; links out go to the official sites.
