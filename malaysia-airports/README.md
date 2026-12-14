# Malaysia Airports passenger and corporate platform: concept prototype

A working concept redesign of the Malaysia Airports (MAHB) passenger and corporate websites, built with Next.js
16.4.6, React 19.3 and Tailwind CSS 4.3. This file is the handover README and the index of the project's
deliverables. Handover date: 6 December 2026 (Kuala Lumpur time), after the visual redesign, the final verification
(round nine), the fourth panel review, round ten, which answered four further client requests, and round eleven,
which closed round ten's open points and answered four more (the leadership team, moving heroes, the logo in full
colour and detailed floor plans), each verified on a production build ([Round ten](#round-ten),
[Round eleven](#round-eleven)).

> **Not an official Malaysia Airports website.** This is an independent concept prototype. It is not made, endorsed
> or operated by Malaysia Airports Holdings Berhad. Flight information is simulated, maps are schematic, the
> photographs and video clips are licensed Wikimedia Commons material rather than MAHB's own, and the site tells search
> engines not to index it unless its owner switches that off (`SITE_INDEXING`, below). At the client's request for this
> private concept presentation it shows the Malaysia Airports logo, MAHB's trademark (since round ten), and the
> leadership team's names, biographies and portraits as MAHB's corporate website published them on 5 December 2026
> (since round eleven); the "Concept prototype, not an official Malaysia Airports website" banner stays on every page.
> Do not use it to plan real travel.

**Status in one line.** The fourth panel review judges it ready now for stakeholder demonstrations (as a labelled
concept on demonstration data) and for a moderated usability study on phones in English and Malay, not yet ready for
a closed pilot at KLIA, and not ready for a public launch ([`docs/qa/panel/review-4.md`](docs/qa/panel/review-4.md),
section 8). That is expert judgement on a prototype that runs on demonstration data, not the result of a user study.

Contents: [What this is](#what-this-is) · [The visual redesign](#the-visual-redesign) ·
[Live preview](#live-preview) · [Product tour](#product-tour) · [Running it](#running-it) ·
[Environment variables](#environment-variables) · [Project structure](#project-structure) ·
[Content and provenance](#content-and-provenance-model) · [Deliverables index](#deliverables-index) ·
[Key results](#key-results) · [Known limitations](#known-limitations) · [Credits and licences](#credits-and-licences)

---

## What this is

The project ran in phases between 16 November and 5 December 2026: research and an audit of the current MAHB sites,
a benchmark of ten airport websites, strategy and information architecture, three homepage concepts and a design
system, the build, five QA evaluations (performance, accessibility, usability, content integrity, security), a review
panel, five fix rounds with a second and third panel review between them, a sixth fix round on the third review's
team pilot conditions, a full visual redesign at the client's request (below) with its own polish and fix passes,
three further verification rounds (seven to nine), a fourth panel review, round ten (a smoother map, motion, the
Malaysia Airports logo and a page for every missing section) and round eleven (round ten's open points, the leadership
team, moving heroes, the logo in full colour and floor plans). Each fix round and each redesign stage was verified on a
production build; round six's code was first verified in round seven.

What is real, what is simulated and what does not exist:

| Kind | What it covers | How it is shown |
|---|---|---|
| **Sourced facts** | Airports, terminals, facilities, transport, parking, guides, help, notices and corporate pages | Each record cites its sources (with the date retrieved) and carries a provenance tag. Most facts come from web search results of 16 and 17 November 2026 and have not been confirmed with MAHB ([`docs/research/content-provenance.md`](docs/research/content-provenance.md)). Since round eleven the floor plans' shops, restaurants, facilities, lots and hours and the leadership team were read first hand from MAHB's own pages on 5 December 2026. Anything no source gives is shown as "Not published", never guessed |
| **Demonstration data** (prototype-only) | Every flight, gate, time, status, check-in row, queue estimate, car-park space figure and alert; e-mail alerts; the drawings of the terminal maps and the few illustrative points on them | "Demonstration data" notes and Demo chips. A demo provider generates flights deterministically from the airport, date and time; the official flight provider is a stub that throws by design. There is no official MAHB feed of any kind. The floor plans are drawn by this prototype ("Schematic floor plan, not to scale"); each published place on them says its position is approximate within its published area |
| **Licensed photographs and clips** (stand-in) | 46 Wikimedia Commons photographs behind heroes, bands and cards (30 until round ten); since round eleven three Commons video clips behind four key pages' heroes | Credited on the image where the layout carries a credit line and in full on `/en/credits` and `/ms/credits`, which also says they are not MAHB's photographs ([Credits and licences](#credits-and-licences)) |
| **Malaysia Airports' own material** (client's, used with credit) | The logo (round ten); the leadership team's names, titles, biographies and 28 portraits (round eleven) | Used at the client's request in this private presentation, each with its source; the leadership page dates every group "retrieved 5 December 2026" and says the official page is the record |
| **Kept on the device** | My journey (saved flights and places), the parked-car note, display settings, recent searches, saved offline pages, concierge consent and conversation | Browser storage only; nothing personal is stored on the server |
| **Coming soon** (round ten) | 269 airport sections per language that have no content yet (538 pages) | Each URL answers with a coming-soon page: what the finished page will show, what is ready now at that airport, where the same page is ready and where to check today. It states no facts about the airport and is kept out of search engines |
| **Not built** | Accounts, booking, payment, a push server (demonstration flight notifications appear only while a page is open) | Links go to the official or partner sites |

The interface is in English and Bahasa Malaysia (`/en`, `/ms`). The Malay text is a draft: a native-speaker review
and confirmation of official Malay airport names were deferred (backlog item OOS-14).

## The visual redesign

After the third review the client judged the interface "really bad, so basic" and chose real licensed photography,
a Hamad and Dubai premium feel, Apple and Airbnb-clean polish and a modern travel-app experience. The redesign
(Direction v2, [`docs/design/direction.md`](docs/design/direction.md)) kept every structural, data, honesty and
accessibility rule of design system 1.0 and replaced the visual language: midnight navy and gold, white and cool-grey
surfaces, photography behind scrims, glass panels, large Hanken Grotesk headings, generous radii and pill controls
([`docs/design/design-system.md`](docs/design/design-system.md), version 2.0, now 2.2; the living style guide at
`/en/design-system`). Component props and behaviour were kept; new primitives were added (`HeroMedia`, `MediaCard`,
`GlassPanel`, `StatusPill` and a server-rendered `Photo`).

It was built in stages, each critiqued by a creative director who did not design it and then verified:

| Stage | Fix logs | Critique (score out of 10) | Verification |
|---|---|---|---|
| One: design system, shell, home, airport and flight pages | [`redesign1-home.md`](docs/qa/fixes/redesign1-home.md), [`redesign1-flights.md`](docs/qa/fixes/redesign1-flights.md), [`redesign1-polish.md`](docs/qa/fixes/redesign1-polish.md) | [`critique-redesign1.md`](docs/design/critique-redesign1.md): 5.8 | Round seven |
| 1b: the photographs put to work | [`redesign1b-integrate.md`](docs/qa/fixes/redesign1b-integrate.md), [`redesign1b-polish.md`](docs/qa/fixes/redesign1b-polish.md) | [`critique-redesign1b.md`](docs/design/critique-redesign1b.md): 6.4 | Round seven, addendum |
| 1c: cinematic heroes, one colour grade for the set | [`redesign1c.md`](docs/qa/fixes/redesign1c.md) | | Round seven, addendum two |
| Two: the rest of the site | [`redesign2-content.md`](docs/qa/fixes/redesign2-content.md), [`redesign2-services.md`](docs/qa/fixes/redesign2-services.md), [`redesign2-polish.md`](docs/qa/fixes/redesign2-polish.md) | [`critique-redesign2.md`](docs/design/critique-redesign2.md): 6.9, before its polish | Round eight |
| Three: performance and the phone | [`redesign3-perf.md`](docs/qa/fixes/redesign3-perf.md), [`redesign3-phone.md`](docs/qa/fixes/redesign3-phone.md) | | Round eight, addendum (closing polish) |
| Closing fix | [`closing-fix.md`](docs/qa/fixes/closing-fix.md) | | Round nine |

Screens of the stages are in [`docs/design/redesign-preview/`](docs/design/redesign-preview/); the prototype gallery
was retaken on the final build. In the fourth review all three lenses found the client's complaint answered (ui and
nav each rose from 4.0 to 4.5); its measured cost is lab speed (see [Key results](#key-results)).

### Round ten

After the fourth review the client asked for four things: smooth the Malaysia map, add motion where it makes sense,
use the real MAHB logo instead of the made-up mark, and give every broken or missing link a page that explains what it
will show, marked "coming soon", with a striking photograph.

| Request | What was built | Fix log |
|---|---|---|
| 1. The map | The network map redrawn from Natural Earth 1:10m coastlines (public domain), generated offline by `scripts/art/build-network-map.mjs` into one cached SVG file; real islands under the island airports; a gold line from KLIA to each other international airport; codes that stay a readable size at every width | [`round10-brand-map.md`](docs/qa/fixes/round10-brand-map.md), section 3 |
| 2. Motion | A CSS motion system with its own tokens: heroes settle, sections rise into view as they are scrolled to, board rows flip in, the map builds and its lines draw. Text never fades, the `h1` is never animated, and reduced motion, print and Firefox show the final state | [`round10-motion.md`](docs/qa/fixes/round10-motion.md) |
| 3. The logo | Malaysia Airports' own logo, traced from the PNG on its website into four SVG files (full and symbol, colour and reversed), in the header, menu, footer, 404 page, icons and Open Graph image; the old mark and its wordmark font removed | [`round10-brand-map.md`](docs/qa/fixes/round10-brand-map.md), section 2 |
| 4. Missing pages | A coming-soon page at each of the 269 airport section URLs per language that had answered 404; seven network pages (`/en/flights`, `/en/facilities`, `/en/map`, `/en/lounges`, `/en/shop-dine`, `/en/transport`, `/en/parking`) where the header leads when no airport is chosen; 16 more photographs; redirects for the retired "not published" notice and for 44 typed addresses | [`round10-pages.md`](docs/qa/fixes/round10-pages.md) |

A creative director critiqued the round five times, with polish passes 0 to 3 in between (all in
[`round10-motion.md`](docs/qa/fixes/round10-motion.md)): [`critique-round10-0.md`](docs/design/critique-round10-0.md)
6.5, [`critique-round10-1.md`](docs/design/critique-round10-1.md) 7.0,
[`critique-round10-2.md`](docs/design/critique-round10-2.md) 8.0, [`critique-round10-3.md`](docs/design/critique-round10-3.md)
8.5 and, after the last pass, [`critique-round10-4.md`](docs/design/critique-round10-4.md) **8.5, no blockers** (map 8.5,
motion 8.5, logo 9.0, coming-soon pages 9.0, network pages 8.0). These are one expert's scores, not measurements; the
review panel has not scored round ten. Verification ([`verification.md`](docs/qa/verification.md), "Round ten",
R10-1 to R10-15) accepted all four requests on a production build; its figures are under [Key results](#key-results).
The design rules are in [`design-system.md`](docs/design/design-system.md), version 2.1 (sections 7, 8.1, 10.4, 16 and
17), and the architecture in [`architecture.md`](docs/engineering/architecture.md), section 2.6.

### Round eleven

The client approved one short round to fix round ten's open points (the Malay board preview cut off its status
labels; the network pages' map was small and its not-ready codes faint; KLIA's card showed one photograph on nearly
every coming-soon page; Borneo was the smaller map panel on phones; photo-led pages took 3.0 to 3.8 s to show their
main photograph), then added three requests, and then one more:

| Request (the client's words) | What was built | Fix log section |
|---|---|---|
| 1. "Corporate pages look very incomplete, take from mahb corporate site for details about the leadership team" | A leadership page (`/en/corporate/leadership`) with the 11-member Board, its seven committees and the 18-member management team: each person's published portrait, name and title as published, appointment date where the biography gives one and the biography summarised in English and Malay in a sheet. Every group says "retrieved 5 December 2026" and that the official page is the record. About, Governance (a report library, 2014 to 2023) and Business were filled in from MAHB's own pages | [Corporate pages](docs/qa/fixes/round11.md#corporate-pages) |
| 2. "The homepage, main image need to be a motion rather than a still frame. In fact do so for all key sites pages" | The home, KLIA, Langkawi and the Flights network page play a short, silent, looping Commons clip over a poster from the same frame, fetched only after the page has loaded and never under reduced motion, Save-Data or a slow connection; Penang, Kota Kinabalu, Kuching, KLIA transport, six network pages and the corporate home slowly drift their photograph, because no suitable licensed footage exists. Every moving hero has a Pause button | [Hero motion](docs/qa/fixes/round11.md#hero-motion) |
| 3. "Some strapline that shows mahb logo is white, make it consistently the dark blue color" | The logo appears only in its official full colour, always on solid white: a white header bar in the light theme, a white tab on the midnight bar in the dark theme, white plates in the footer, menu and share image. The reversed files are deleted | [Full-colour logo](docs/qa/fixes/round11.md#full-colour-logo) |
| Added: "a detailed map of the floorplan showing all the shops, amenities, info etc." | Floor plans drawn by this prototype for KLIA Terminal 1 (7 levels) and Terminal 2 (5 levels) and for Penang, placing every shop, restaurant, amenity and information point MAHB publishes (KLIA: 160 and 133 places, with lots and hours), each with its source and labelled "approximate position within" its published area, because MAHB publishes no floor-plan drawing; category icons, zoom, a synchronised list, a details card, search and deep links. Langkawi, Kota Kinabalu and Kuching are built but not switched on | [Floor plans: data](docs/qa/fixes/round11.md#floor-plans-data), [Floor plans: interface](docs/qa/fixes/round11.md#floor-plans-interface) |

The open points are in [Map and network pages](docs/qa/fixes/round11.md#map-and-network-pages), [Page
defects](docs/qa/fixes/round11.md#page-defects) and [Speed](docs/qa/fixes/round11.md#speed); a creative director's
critique ([`critique-round11-0.md`](docs/design/critique-round11-0.md), 7.5 of 10, three blockers) led to a polish pass
([Polish 0](docs/qa/fixes/round11.md#polish-0)), after which the second critique
([`critique-round11-1.md`](docs/design/critique-round11-1.md)) scored it **8.0, no blockers** (map 9.0, logo 9.0,
corporate 8.5, network pages 8.5, coming soon 8.5, home 8.0, hero motion 8.0, floor plans 7.0, speed feel 7.0). These
are one expert's scores, not measurements; the review panel has not scored rounds ten or eleven. Verification
([`verification.md`](docs/qa/verification.md), "Round eleven", R11-1 to R11-15) accepted every claim in the fix log
after fixing three defects it found in product code; its figures are under [Key results](#key-results). The design
rules are in [`design-system.md`](docs/design/design-system.md), version 2.2 (sections 7.8, 10.4, 16 to 19; floor
plans in section 18, leadership in 19), the media in [`photography.md`](docs/design/photography.md) ("Video (round
11)", "Leadership portraits") and the architecture in [`architecture.md`](docs/engineering/architecture.md), section
2.7.

## Live preview

A private preview runs at **https://mahb-concept.vercel.app**, behind Vercel Authentication: only people signed in to
Vercel with access to the project can open it, and the site also sends `noindex`. It runs on Vercel's serverless
platform, not on `next start`, so rate limits and measurement counts are per instance and short-lived (see
[Known limitations](#known-limitations), item 13). This README does not record which build is live: once signed in,
`/api/health` reports the build version (`APP_VERSION`, by default the build time to the minute).

**Deploying it again** with the Vercel CLI, from a clean export of this folder (never from the repository root, and
never with a token on the command line, in a file or in this repository):

```bash
EXPORT="$(mktemp -d)/mahb-concept"                 # outside the repository
# from the repository root, the folder that holds malaysia-airports/
rsync -a --exclude node_modules --exclude .next --exclude .data --exclude test-results \
  --exclude tsconfig.tsbuildinfo --exclude .vercel --exclude '.env*' malaysia-airports/ "$EXPORT/"
printf 'docs\ne2e\nscripts\n' > "$EXPORT/.vercelignore"   # not needed to build or serve the app
cd "$EXPORT"
npx vercel login                                   # interactive sign-in
npx vercel link                                    # choose the existing project mahb-concept
npx vercel env add METRICS_STORE production        # value: memory (the serverless file system is not durable)
npx vercel env add TRUSTED_CLIENT_IP_HEADER production   # value: x-real-ip (the header Vercel sets to the client address)
npx vercel env add NEXT_PUBLIC_SITE_URL production       # recommended, value: https://mahb-concept.vercel.app
npx vercel deploy --prod
```

`vercel link` writes a `.vercel/` folder with the project and team ids; keep it out of git. Without
`NEXT_PUBLIC_SITE_URL` the canonical, sitemap and Open Graph URLs name `http://localhost:3000` (the concierge still
works: it also accepts the request's own origin). Leave `SITE_INDEXING` unset. `ANTHROPIC_API_KEY` and `HEALTH_TOKEN`
are optional; without the first the concierge answers with its deterministic wording. Keep Vercel Authentication on
for as long as the prototype carries MAHB's name.

## Product tour

The [prototype gallery](docs/prototype/README.md) shows the critical journeys in screenshots on desktop and phone;
its README names the build they were taken on and what each shows. Routes below are in English; each also exists
under `/ms`.

| Area | Example route | What it does |
|---|---|---|
| Home | `/en` | Moving hero (a silent clip with a Pause button) with flight search and inline results, a "Departing now" card, airport chooser, board preview, saved-flight card |
| Airports | `/en/airports`, `/en/kul` | Directory of 39 airports, led by photo cards of the five international airports; per-airport overview with terminal choice |
| Flights | `/en/kul/flights`, `/en/kul/flights/<id>` | Departures and arrivals board; flight page with a boarding-pass summary and a journey timeline; save and follow |
| My journey | `/en/journey` | Saved flights, timeline and parked-car note, held in the browser |
| In the terminal | `/en/kul/map`, `/en/kul/map?t=T2`, `/en/pen/map`, `/en/kul/facilities`, `/en/kul/lounges`, `/en/kul/shop-dine` | Floor plans (round eleven) of KLIA's two terminals and Penang with every published shop, restaurant, amenity and counter, by level, with filters, search, a details card with the source, and routes to gates; facilities with filters; lounges; shop and dine |
| Getting there | `/en/kul/transport`, `/en/kul/parking`, `/en/kul/transit` | Transport planner, parking calculator, transfer planner between terminals |
| Network pages (round ten) | `/en/flights`, `/en/transport`, `/en/parking` and four more | One page per section across the network: where it is ready, an airport picker that continues to the section, the network map, and the airports where it is coming soon |
| Coming soon (round ten) | `/en/kch/parking`, `/en/bbn/shop-dine` | A section without content at that airport: what the page will show, what is ready now, where it is ready, where to check today |
| Help | `/en/guides`, `/en/help`, `/en/notices`, `/en/search`, `/en/concierge` | Guides, help centre, travel notices, site search and the concierge |
| Inclusion | `/en/accessibility` | Accessibility hub. Display settings (theme, text size, contrast, motion) are in the site header on every page |
| Corporate | `/en/corporate`, `/en/corporate/leadership` | About, leadership (round eleven: the Board, its committees and the management team, with portraits and biographies), business, careers, contact, governance (with a report library), network, news, sustainability |
| About | `/en/about-this-prototype`, `/en/design-system`, `/en/credits` | Method and data notes; the living style guide; the photo credits |
| Offline | `/en/offline` | In production builds a service worker keeps guidance pages for offline reading; the offline page lists what is saved |

The concierge answers from the project's sourced content. Until the visitor consents, answers are built in the
browser and the question is not sent (a flight question fetches the public demonstration boards from the flight
feed, as the board does; since round five the concierge reads the same feed as every other flight surface); with
consent, questions go to `POST /api/concierge`. If the server has `ANTHROPIC_API_KEY`, a model may reword the grounded
answer (see below); otherwise the deterministic wording is used.

## Running it

All commands run from this folder (`malaysia-airports/`). It sits inside a larger repository whose root holds an
unrelated site; the CI workflow for this app is at
[`../.github/workflows/malaysia-airports-ci.yml`](../.github/workflows/malaysia-airports-ci.yml).

**Requirements.** Node.js 22 (the version CI uses; Next.js 16.4.6 itself requires 20.9 or later) and npm. Install
with the lockfile:

```bash
npm ci
```

**Development server** (http://localhost:3000; `/` redirects to `/en` or `/ms` by the `lang` cookie, then
`Accept-Language`):

```bash
npm run dev
```

**Production build and server.** Status codes, prefetching, the proxy and the image optimizer's caching only behave as
in production here.

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run build
npm start                                   # next start, port 3000; add -- -p <port> to change it
```

`.next` is not in git. This working copy holds build 2 of round ten's verification (build ID `BeITRI65XRuMfqh-GxKur`,
built for `http://localhost:3100`; round nine's, reviewed by the fourth panel and photographed for the gallery, was
`z7n3XEhNmKBMP1J5FiHO5`), which `npx next start -p 3100` serves as is; a fresh clone must build first. The build
prerenders 925 pages, 538 of them coming-soon pages, so it takes longer and writes about 224 MB of HTML. The first request for each photograph size is
slow while the optimizer encodes it (AVIF); load the photo-led pages once before a demonstration or a measurement.
Late at night Kuala Lumpur time the KLIA board's six-hour window is thin or empty (round four found it empty from about
22:55 to 05:05 and round five, on 22 November, from about 22:55 to 01:00; the fourth review counted 7 departures at
01:28 on 5 December; it depends on the day's demonstration timetable); the board says so and offers
earlier and later flights, but presenters may prefer a morning clock. Flight statuses follow the server clock and
timelines the browser clock: change both or neither ([gallery](docs/prototype/README.md#observations-made-while-capturing),
item 10).

**Checks and tests.**

| Command | What it runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` (run `npm run typegen` first on a clean checkout for the route types) |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests (`src/**/*.test.ts`), including `validateAllContent()` and the photo library's checks (`src/content/images.test.ts`): bad content fails the run |
| `npm run check` | `next typegen`, type check, lint and unit tests in one go |
| `npm run e2e` | Playwright (24 spec files) on a desktop (1440 x 900) and a phone (Pixel 7, 390 x 844) Chromium project. It builds and serves on port 3100, or reuses a server already there (not on CI). axe-core scans run inside the specs with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` (`e2e/support/axe.ts`) |
| `npm run audit:prod` | `npm audit` of production dependencies at high severity |
| `npm run budgets` | Lighthouse CI against `lighthouserc.json` (starts `next start -p 3100`; the port must be free). Last run locally in round five, when it failed, as the budgets predicted, with 10 assertion failures; not run since the redesign (rounds seven to nine measured with `scripts/qa/lighthouse.mjs`). It has not run on a CI runner |
| `node scripts/design-tokens.mjs` | Contrast audit of the colour tokens in every theme and scope; rewrites `src/components/design-system/token-data.ts` and exits 1 below threshold or if the no-JavaScript dark fallback has drifted |

To run the end-to-end suite against a server you start yourself, start it with the trusted test header, or every
worker shares one rate-limit bucket and flight pages answer 429:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3100 npm run build    # as in verification; skip if .next is current
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its process group afterwards
npx playwright test --trace off --workers=4
NODE_OPTIONS="--require ./scripts/qa/night-clock.cjs" E2E_NIGHT=2026-11-18T23:30:00+08:00 npx playwright test --trace off   # browser clock at night
PLAYWRIGHT_WEBKIT=1 npx playwright test --project=webkit-phone   # after `npx playwright install webkit`; never run yet
```

The server writes `.data/metrics.json` while it serves (the default metric store); delete it afterwards if you do not
want to keep the counts. The measurement scripts verification uses (static and rendered link crawls, search-index,
canonical and `$RC` checks, first-load JavaScript, the Lighthouse harness, interaction latency, layout shift, type
sizes, the round-four and round-five acceptance checks, and the night-clock preload) are in `scripts/qa/`; how to run
each against a local build is in [`scripts/qa/README.md`](scripts/qa/README.md). The reproduction recipes are in
[`docs/qa/verification.md`](docs/qa/verification.md), sections N7 (round nine) and R10-15 (round ten); the axe sweep,
the pixel check of text over photographs, the layout-shift probes and, in round ten, the section-URL and motion-state
checks they name were kept in the session's scratch folder, not in `scripts/qa/`.

**The map's coastlines** are generated, not hand-drawn: `node scripts/art/build-network-map.mjs` rebuilds
`src/components/airport/network-map-coast.svg` from Natural Earth (it downloads the minor-islands file once into
`node_modules/.cache/network-map/`). The output is committed and the build does not run the script; run it only when
the map's panels, scale or simplification change.

## Environment variables

Checked against the code on 21 November 2026, after round five and again for this handover (no variable was added or
changed by the redesign or by round ten). None is required for local use. Round ten added one build constant that is
not a variable to set: `next.config.ts` fills `MA_BUILD_TIME` from the build's own clock, so the home's HTML leaves out
notices that had ended before the build. "Build" means the value is fixed when `next build` runs;
"server" means the server reads it at run time. The values used on the live preview are under
[Live preview](#live-preview).

| Variable | Read at | Default | Effect |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Build | `http://localhost:3000` | Public origin for canonical, `hreflang`, sitemap and Open Graph URLs, and one of the origins the concierge accepts. An `https:` value adds `upgrade-insecure-requests` to the CSP. Set it to the real origin before building |
| `SITE_INDEXING` | Build | unset | Only the value `allow` lets search engines index the site: it removes the `X-Robots-Tag: noindex, nofollow` header and the `noindex` robots meta. (In the code the resulting constant is `SITE_INDEXABLE`; there is no variable of that name.) |
| `MA_DEMO_ALERT` | Build | `home` | Where the demonstration alert strip shows (round 15, D-1): `home` (the home and notices pages), `on` (every page, as in round 14), `off` (none). A real critical alert shows on every page whatever the value. Read when `next build` runs (`next.config.ts` inlines it and every page is prerendered): to switch, rebuild and redeploy with it set. Setting it on `next start` or as a runtime variable changes nothing |
| `APP_VERSION` | Build | Build time, to the minute | Names the service worker's caches and triggers the "new version" prompt; exposed as `NEXT_PUBLIC_APP_VERSION` and reported by `/api/health`. CI sets it to the commit for repeatable builds |
| `NEXT_DIST_DIR` | Build and dev | `.next` | Output folder, so several dev servers can run in one checkout (`NEXT_DIST_DIR=.next-map npx next dev -p 3201`). Production builds use the default |
| `TRUSTED_CLIENT_IP_HEADER` | Server | unset | A header your CDN or host overwrites with the client address (for example `cf-connecting-ip`; `x-real-ip` on Vercel); rate limits key on it. Must match `[a-z0-9-]`, at most 64 characters |
| `TRUSTED_PROXY_HOPS` | Server | unset | Alternative to the header: how many of your own proxies append to `X-Forwarded-For` (a whole number from 1 to 9); the client is that many entries from the right. With neither variable, a production server warns at start-up and falls back to the address nearest the server, which a client can forge, with a site-wide ceiling of 10 times each per-client limit |
| `ANTHROPIC_API_KEY` | Server | unset | Optional. Turns on AI rewording of concierge answers: the server sends the question, the deterministic answer and its source statements (no flight id, no client details) to the Anthropic Messages API. The reply must pass a fact guard (no number or name absent from the context); any failure, refusal or timeout (8 s) keeps the deterministic text. Secret: never commit it |
| `CONCIERGE_MODEL` | Server | `claude-opus-5-5` | Model id for that rewording |
| `CONCIERGE_MAX_CALLS_PER_MINUTE`, `_PER_DAY`, `_PER_MONTH` | Server | 30, 2,000, 40,000 | Site-wide caps on paid model calls (per process); a circuit breaker opens after 5 consecutive failures for 60 s |
| `HEALTH_TOKEN` | Server | unset | Secret of at least 16 characters. A request to `/api/health` with `Authorization: Bearer <token>` gets the detailed body (provider modes, runtime, model-budget, CSP-report and metrics counters, and the metric store's state, `measurementStore`); others get `{ status, build }` |
| `METRICS_STORE` | Server | `file` | Where `/api/metrics` keeps its aggregate counts: `file` (one `next start` instance), `kv` (several instances or a serverless host, when the counts must be kept) or `memory` (tests, and the private Vercel preview, where the counts are not kept) |
| `METRICS_STORE_FILE` | Server | `.data/metrics.json` | The file store's path (git-ignored). Put it on a persistent volume, or the counts last only as long as the container. If it cannot be written, counting continues in memory and the health body reports `degraded: true` |
| `METRICS_KV_URL`, `METRICS_KV_TOKEN` | Server | unset | With `kv`: a Redis-compatible REST endpoint (https only) and its token. Secret: never commit the token. Without both, the file store is used ([`architecture.md`](docs/engineering/architecture.md), section 6.9) |
| `GIT_COMMIT`, `VERCEL_GIT_COMMIT_SHA` | Server | unset | Commit shown in the detailed health body |

Test-only: `PLAYWRIGHT_BASE_URL` (run the suite against a running server; no server is started), `PLAYWRIGHT_WEBKIT=1`
(add the WebKit phone project), `E2E_STATUS_CODES=1` (run the status-code test against an external server), `CI`
(retries, two workers, no server reuse), `E2E_NIGHT` (the browser clock for `scripts/qa/night-clock.cjs`; keep it
on 18 November, the date the clock-pinned tests use).

## Project structure

```text
malaysia-airports/
├── src/
│   ├── app/                  App Router. [lang]/ holds every page in en and ms ([lang]/credits the photo credits);
│   │                         [lang]/[airport]/ the airport sections; api/ the flights (demo), concierge, health,
│   │                         csp-report and metrics routes; sitemap.ts, robots.ts, manifest.ts,
│   │                         global-not-found.tsx, globals.css (design tokens)
│   ├── components/           UI by area: shell, home, airport (with the network map and its generated coastline
│   │                         SVG), flights, map, facilities, transport, parking, commerce, guides, help, concierge,
│   │                         search, corporate, coming-soon (the coming-soon and network pages, round ten), platform,
│   │                         design-system, ui (primitives, including Photo, HeroMedia, MediaCard and
│   │                         image-config.ts), art (the vignettes and, in art/mahb/, the logo files), common
│   ├── content/              The typed content layer: zod schemas (types.ts), sources, airports/ (one file per
│   │                         airport with content), floorplans/ (the floor plans' places, sources and layout rule),
│   │                         guides, FAQs, notices, corporate, leadership.ts (the Board and management team),
│   │                         images.ts (the photo library and its credits), videos.ts (the hero clips and which
│   │                         key pages move); content.test.ts and its siblings validate it
│   ├── lib/                  Logic: providers (flight feed, demo and official stub), flights, journey, map, search,
│   │                         concierge (engine, rate limits, fact guard, optional rewording), i18n, seo (with the
│   │                         typed-address shortcuts, shortcut-redirects.ts), storage, retrying-import.ts
│   ├── fonts/                Self-hosted Hanken Grotesk, Fraunces and Geist Mono (woff2) and their definitions
│   ├── proxy.ts              Locale redirects, per-route request limits, flight-id checks, the retired
│   │                         "not published" URL and upper-case airport codes (308 to the real URL)
│   └── instrumentation.ts    Start-up warning when no trusted client-address source is configured
├── public/images/            The 46 photographs (JPEG sources; the optimizer serves AVIF or WebP) and, in
│                             corporate/, the 28 leadership portraits (AVIF, MAHB's own, round eleven)
├── public/video/             The three hero clips (WebM and MP4, desktop and phone) and their posters (round eleven)
├── e2e/                      Playwright specs (29) and the shared axe helper (support/axe.ts)
├── scripts/design-tokens.mjs Contrast audit of the colour tokens
├── scripts/art/              build-network-map.mjs: the map's coastlines from Natural Earth (round ten)
├── scripts/qa/               Verification's measurement scripts (crawls, canonical, $RC, first-load JS,
│                             Lighthouse, interaction latency, layout shift, type sizes, acceptance checks,
│                             night clock) and their README
├── docs/                     Research, strategy, design, engineering, prototype gallery and QA (indexed below)
├── next.config.ts            Security headers, CSP, image formats and sizes, indexing switch, build version
├── playwright.config.ts      vitest.config.ts  eslint.config.mjs  lighthouserc.json  tsconfig.json
└── AGENTS.md                 Framework note for coding agents (written by next dev; keep it)
```

Engineering rules for anyone changing the code: [`docs/engineering/build-spec.md`](docs/engineering/build-spec.md)
(the contract), [`docs/engineering/next16-notes.md`](docs/engineering/next16-notes.md) (Next.js 16 rules), the
per-area hand-off notes in [`docs/engineering/handoffs/`](docs/engineering/handoffs/) (written before the redesign;
for the visual layer [`docs/design/design-system.md`](docs/design/design-system.md) and
[`docs/design/photography.md`](docs/design/photography.md) take precedence) and the architecture's account of the
redesign and of rounds ten and eleven ([`docs/engineering/architecture.md`](docs/engineering/architecture.md), sections
2.5 to 2.7).

## Content and provenance model

- **Content is code.** Every fact lives in a TypeScript module under `src/content/`, validated by zod schemas and
  cross-reference checks at test time. There is no CMS or database. At handover the registry holds 39 airports (six
  with a content file: KUL, PEN, BKI, KCH, LGK and SZB; the rest have an overview or a directory listing), 270
  sources, 11 guides, 11 help topics, 28 FAQs, 46 photographs, 3 video clips, three floor plans (KLIA Terminal 1 and
  Terminal 2, Penang) and 29 leadership entries, and `validateAllContent()` reports 0 issues.
- **Every published item cites at least one source** by id. Each source records its publisher, URL, retrieval date,
  its own date (or `undated`) and its kind: `official`, `government`, `operator`, `news`, `aggregator` or `other`.
- **Every piece of guidance carries one of four provenance tags**, shown on screen: `official` (an authoritative
  source: the airport, an airline or operator, or government), `estimated` (our calculation, a typical value, or a
  fact only third parties report), `suggestion` (optional advice) and `demo` (simulated). Tests enforce that
  "Official" needs an authoritative source and that social-media posts are never Official.
- **Unknown values stay empty** and the interface prints "Not published". A whole section with no content is a
  coming-soon page (round ten), which says what the page will show and states no fact the content layer does not hold.
- **Floor-plan places say how precise they are** (round eleven). Every published place on a plan carries its source
  and a precision: `zone` ("Approximate position within {area}"), `landmark` ("near {landmark} as published") or
  `exact` (none today: MAHB publishes no floor-plan drawing). Validation rejects a published place outside its
  published area; places too vague to draw are listed with their published location instead.
- **The leadership team is a dated snapshot** (round eleven): names and titles exactly as MAHB's corporate pages
  published them on 5 December 2026, biographies summarised from them, portraits as published; the page says the
  list may have changed and links the official pages.
- **Publishing rule for research facts:** only facts from search evidence with high or medium confidence were
  published; background knowledge and low-confidence facts were withheld. Counts per airport are in
  [`docs/research/content-provenance.md`](docs/research/content-provenance.md).
- **Every photograph carries its licence record** (author, licence, links to the licence and the original, what was
  changed) in `src/content/images.ts`; `images.test.ts` refuses a licence outside the accepted set or a photograph without
  its author, licence link and source link, and checks that every use has a photograph. Pages ask for photographs by id, never by file, so MAHB's own photography can replace them without page
  changes ([`docs/design/photography.md`](docs/design/photography.md), "Replacing with Malaysia Airports photography").
- **Operational data sits behind provider interfaces** (`src/lib/providers/`). Boards, flight pages, My journey and
  (since round five) the concierge read a server feed (`/[lang]/[airport]/flights/feed`; the home search and the
  on-device concierge use its several-airport form, `/[lang]/flights/feed`) with a cache, a timeout and
  last-known fallback; the demonstration generator is in no client script. Only demo implementations exist. The
  mapping to a production CMS and to MAHB's systems is in
  [`docs/engineering/architecture.md`](docs/engineering/architecture.md), sections 4 and 5.

## Deliverables index

The brief itself is not among the project files. Deliverables 1, 2, 3, 5 and 8 and Phase 7 are numbered in the
documents themselves; the placement of 4, 6, 7 and Phase 10 follows the project's list of deliverables.

| # | Deliverable | Main document | Supporting material |
|---|---|---|---|
| 1 | Global benchmarking report and audit of the current MAHB sites | [`docs/strategy/benchmark-report.md`](docs/strategy/benchmark-report.md); [`docs/research/audit/mahb-audit.md`](docs/research/audit/mahb-audit.md) | Ten benchmark reports and the scoring matrix in [`docs/research/benchmarks/`](docs/research/benchmarks/) ([`matrix.json`](docs/research/benchmarks/matrix.json)); [`a-passenger-klia.md`](docs/research/audit/a-passenger-klia.md); [`firsthand-observations.md`](docs/research/audit/firsthand-observations.md); raw captures in [`docs/research/direct/`](docs/research/direct/) and [`docs/research/screenshots/`](docs/research/screenshots/) |
| 2 | Product strategy | [`docs/strategy/product-strategy.md`](docs/strategy/product-strategy.md) | |
| 3 | Sitemap and information architecture | [`docs/strategy/sitemap.md`](docs/strategy/sitemap.md) | The generated sitemap, `src/app/sitemap.ts` |
| 4 | Design system, direction and concepts | [`docs/design/design-system.md`](docs/design/design-system.md) (version 2.2: 2.0 with round ten's logo, motion, coming-soon and network page patterns and map, and round eleven's moving heroes, full-colour logo, floor plans and leadership pages); [`docs/design/direction.md`](docs/design/direction.md) (Direction v2) | Photography: [`docs/design/photography.md`](docs/design/photography.md) and the credits page `/en/credits`. Creative-director critiques of the redesign: [`critique-redesign1.md`](docs/design/critique-redesign1.md) (5.8), [`critique-redesign1b.md`](docs/design/critique-redesign1b.md) (6.4), [`critique-redesign2.md`](docs/design/critique-redesign2.md) (6.9); of round ten, [`critique-round10-0.md`](docs/design/critique-round10-0.md) (6.5) to [`critique-round10-4.md`](docs/design/critique-round10-4.md) (8.5); of round eleven, [`critique-round11-0.md`](docs/design/critique-round11-0.md) (7.5) and [`critique-round11-1.md`](docs/design/critique-round11-1.md) (8.0). Stage screens: [`docs/design/redesign-preview/`](docs/design/redesign-preview/). Version 1.0's three homepage concepts, each an `index.html` with screenshots: [`a-tenun`](docs/design/concepts/a-tenun/), [`b-rimba`](docs/design/concepts/b-rimba/), [`c-laluan`](docs/design/concepts/c-laluan/), and the panel's [`evaluation.md`](docs/design/concepts/evaluation.md). The living style guide at `/en/design-system`; [`handoffs/design-system.md`](docs/engineering/handoffs/design-system.md) (version 1.0) |
| 5 | Prototype of the critical journeys | [`docs/prototype/README.md`](docs/prototype/README.md) (the journeys on desktop and phone; it names the build they were taken on) | [`docs/prototype/screenshots/`](docs/prototype/screenshots/) |
| 6 | Working implementation | This folder: `src/`, `public/`, `e2e/`, the configuration and this README; the private preview ([Live preview](#live-preview)) | [`build-spec.md`](docs/engineering/build-spec.md), [`next16-notes.md`](docs/engineering/next16-notes.md), [`handoffs/`](docs/engineering/handoffs/) (integration log: [`integration.md`](docs/engineering/handoffs/integration.md)) |
| 7 | Quality assurance report | [`docs/qa/qa-report.md`](docs/qa/qa-report.md) (the evaluations of 18 November) and [`docs/qa/verification.md`](docs/qa/verification.md) (every round since; the state against the brief is the summary table of "Round nine", updated by "Round ten" and "Round eleven") | Audits: [`accessibility.md`](docs/qa/accessibility.md), [`performance.md`](docs/qa/performance.md), [`usability.md`](docs/qa/usability.md), [`content-integrity.md`](docs/qa/content-integrity.md), [`security.md`](docs/qa/security.md) (each with a `.json` of findings). Backlog: [`fix-backlog.md`](docs/qa/fix-backlog.md). Fix logs in [`docs/qa/fixes/`](docs/qa/fixes/): rounds one to five, round six ([`round6-access.md`](docs/qa/fixes/round6-access.md), [`round6-ask.md`](docs/qa/fixes/round6-ask.md)), the redesign (`redesign*.md`, listed under [The visual redesign](#the-visual-redesign)), [`closing-fix.md`](docs/qa/fixes/closing-fix.md), round ten ([`round10-brand-map.md`](docs/qa/fixes/round10-brand-map.md), [`round10-motion.md`](docs/qa/fixes/round10-motion.md), [`round10-pages.md`](docs/qa/fixes/round10-pages.md)) and round eleven ([`round11.md`](docs/qa/fixes/round11.md)). Verification: rounds one to five, then round seven (which also verified round six's code) with two addenda, round eight with its addendum, rounds nine, ten and eleven, all in [`verification.md`](docs/qa/verification.md). Panel: [`panel-summary.md`](docs/qa/panel/panel-summary.md) (round one), [`re-review.md`](docs/qa/panel/re-review.md) (second), [`review-3.md`](docs/qa/panel/review-3.md) and [`review-3.json`](docs/qa/panel/review-3.json) (third, after round five), [`review-4.md`](docs/qa/panel/review-4.md) and [`review-4.json`](docs/qa/panel/review-4.json) (fourth, after the redesign and round nine) with its lens reports [`review-4-business.md`](docs/qa/panel/review-4-business.md), [`review-4-design.md`](docs/qa/panel/review-4-design.md) and [`review-4-inclusion.md`](docs/qa/panel/review-4-inclusion.md), and the earlier lens reports in [`docs/qa/panel/`](docs/qa/panel/). Moderated usability study plan (not yet run): [`usability-study-plan.md`](docs/qa/usability-study-plan.md). Lighthouse summaries: [`lighthouse/`](docs/qa/lighthouse/), [`lighthouse-after/`](docs/qa/lighthouse-after/), [`lighthouse-round2/`](docs/qa/lighthouse-round2/) to [`lighthouse-round5/`](docs/qa/lighthouse-round5/), the redesign's [`lighthouse-redesign1/`](docs/qa/lighthouse-redesign1/), [`lighthouse-redesign1b/`](docs/qa/lighthouse-redesign1b/), [`lighthouse-redesign1c/`](docs/qa/lighthouse-redesign1c/), [`lighthouse-redesign2/`](docs/qa/lighthouse-redesign2/), [`lighthouse-redesign3/`](docs/qa/lighthouse-redesign3/), round nine's [`lighthouse-final/`](docs/qa/lighthouse-final/), round ten's [`lighthouse-round10/`](docs/qa/lighthouse-round10/) and round eleven's [`lighthouse-round11/`](docs/qa/lighthouse-round11/). Measurement scripts: [`scripts/qa/README.md`](scripts/qa/README.md) |
| 8 | Implementation roadmap | [`docs/strategy/roadmap.md`](docs/strategy/roadmap.md) | |
| Phase 7 | Technical architecture and integration | [`docs/engineering/architecture.md`](docs/engineering/architecture.md) | |
| Phase 10 | Security, privacy and resilience | [`docs/engineering/security.md`](docs/engineering/security.md) | Edge rules in [`docs/engineering/edge/`](docs/engineering/edge/); the independent review [`docs/qa/security.md`](docs/qa/security.md); the [CI workflow](../.github/workflows/malaysia-airports-ci.yml) |

Research inputs behind the content: fact files in [`docs/research/facts/`](docs/research/facts/) and
[`docs/research/content-provenance.md`](docs/research/content-provenance.md).

## Key results

The main table's figures are copied from [`docs/qa/verification.md`](docs/qa/verification.md), "Round nine" (measured
4 and 5 December 2026, Kuala Lumpur time, on two production builds of the tree after the redesign; build 2 was
`z7n3XEhNmKBMP1J5FiHO5`). Round ten's and round eleven's figures follow it, each in its own table. "Before" is the QA evaluations of
18 November (tests: integration, 17 November); "Round five" is the last state before the redesign (22 November,
build `b4AW-Kxsx1vSRiJq7KWD0`). All browser figures are lab results in Chromium on a production build in a shared
container: no field data, no real devices, no Safari. The round-nine machine was slower than round eight's (Lighthouse
benchmark index median 1,870 against 1,983).

**Measured**

| Check | Before | Round five | Round nine | Target | Met? |
|---|---|---|---|---|---|
| Types, lint, build | 0 errors, 0 problems | 0 and 0; build with 0 warnings, 363 static pages | 0 and 0; build from clean with 0 warnings, 366 static pages, twice | Clean | Yes |
| Unit tests (Vitest) | 363 passed | 581 in 41 files | **626 in 44 files**, 0 failed, 0 skipped | All pass | Yes |
| End-to-end tests (Playwright, desktop and phone) | 178: 176 passed, 2 skipped | 526: 512 passed, 0 failed, 14 skipped | 724 tests; the last full run **693 passed, 0 failed**, 31 deliberate skips (the two earlier full runs 692 passed and 1 failed each, on timing). One test precondition fixed (A-05 now waits for hydration; 180 of 180). The map test "search a place…" fails intermittently on axe `target-size` (4 of 40 repeats, desktop) | All pass | Yes, with one intermittent test |
| axe-core | 41 call sites, incomplete tag lists | 0 at 60 call sites in 13 specs | **0** on 312 loads (39 page types x English and Malay x light and dark x 390 and 1440 px), after one fix (an ended notice's chip at 4.11:1 on the notices page); 0 on 40 loads with 572 disclosures opened | 0 | Yes (automated) |
| Text over photographs (pixel check) | No photographs | No photographs | **4,480** runs on 384 loads (48 pages x 4 themes x 2 widths), **0 under 4.5:1**, lowest 4.85:1 | 4.5:1 | Yes |
| WCAG 2.2 A and AA (manual) | 8 of 55 criteria failing | All 8 fixed and verified; the third review found two focus defects | The two focus defects fixed in round six (P9 met in all three lenses of the fourth review); the accessibility statement is still dated 22 November 2026, before the redesign (P10 partly met); 40 of 44 board times break inside the number under WCAG 1.4.12 text spacing on a phone (fourth review, chair's check) | AA | Partly: conformance cannot be claimed without screen-reader and WebKit testing |
| Lighthouse accessibility | 100 | 100 in every run | 100 in every run | 95 or more | Yes |
| Broken internal links | 0 (380 pages) | 0 of 1,170 links (438 static pages), 0 of 1,541 rendered | **0 broken, 0 missing anchors**: 1,280 links in the static HTML (468 pages), 1,454 after hydration (287 pages), 470 search-index documents; canonical and hreflang in the head on 278 of 278; `h1` revealed by `$RC` on 0 of 278; all 30 credits complete | None | Yes |
| LCP, Lighthouse mobile, simulated slow 4G | 9 of 15 pages; 6 at 4.1 to 4.8 s | 10 of 10, at most 1.15 s | **5 of 10**: the text-led pages 1.22 to 1.52 s; the five photo-led first screens **2.89 to 3.35 s** (home 3.04, KLIA 3.35, transport 3.04, parking 3.33, guides hub 2.89) | 2.5 s or less | No |
| LCP, congested airport Wi-Fi profile | 2.8 to 2.9 s | 2.57 s (`/en`), 2.65 s (board) | Not re-measured since the redesign | 2.5 s or less | No (round five) |
| CLS | Up to 0.29 (desktop) | Lighthouse at most 0.003; desktop at most 0.041 | Lighthouse 10 of 10 (largest 0.005); 120 loads with a 4x slower CPU, all at 0.031 or less; the KLIA overview at 1024 px up to 0.097 when the visitor is outside Malaysia's time zone (unthrottled) | 0.1 or less | Yes (lab); KLIA at 1024 px close |
| Interaction latency (Pixel 7 profile, 4x CPU) | Home 408 ms, board 784 ms; 4 of 6 pages over 200 ms | 2 of 30 runs over 200 ms | **31 of 45 runs over 200 ms** (the header's airport switcher 288 to 480 ms, about half in its click handler; the home's journey-mode switch 224 to 368 ms) | 200 ms or less | No |
| Total blocking time (load-time proxy for INP) | 0 of 15 pages at 200 ms or less | 2 and 4 of 10 in two sets | **2 of 10** (medians 167 to 500 ms; the flight page 466 to 500 ms) | 200 ms or less | No |
| Lighthouse performance (mobile) | 0 of 15 at 95 or more | 8 and 7 of 10 in two sets | **4 of 10** (map 95, concierge 96, help 96, board 95; the others 86 to 93) | 95 or more | No |
| First-load JavaScript (gzip) | 250 to 275 KB on every route | `/en` 195.7 KB; 18 of 39 routes at 170 KB or less; none over 250 | `/en` **196.8 KB**; **17 of 40** routes at 170 KB or less; 0 over 250; the largest My journey 224.0 KB; CSS 34.3 KB | Home 250, content pages 170 | Home yes; content pages partly |
| Lighthouse CI budgets (`npm run budgets`, run locally) | Never run | 10 assertion failures | Not run since round five | All pass | No |
| Sideways scroll | Present on two pages | 0 at 320 px, 112% and 125% text, three themes (round four's sweep) | 0 px on all 312 axe-sweep loads at 390 and 1440 px; the end-to-end reflow tests pass | None | Yes |
| Known vulnerabilities (`npm audit`) | 0 in production dependencies; 16 high in development tooling | 0 and 0 | 0 in production dependencies; with development packages 1 critical, `cross-spawn` 7.0.6 under `eslint` 9.39.5 (Windows only, not in the deployed app) | 0 | Yes for the app |
| QA backlog, P0 and P1 items | 101 open | 85 verified, 16 not verified (9 of them P0) | Not re-counted since round five | All P0 before any public pilot | No |

The backlog merged 164 findings (86 from QA, 64 from the panels, 14 from a documentation review) into 105 items.

**Measured in round ten** ([`verification.md`](docs/qa/verification.md), "Round ten", R10-1 to R10-10; 5 December
2026, build 2, `BeITRI65XRuMfqh-GxKur`, the one in `.next`). Lighthouse ran on a machine about 1.7 times faster than
round nine's (benchmark index median 3,131 against 1,870), so its TBT and performance scores are not comparable with
the table above.

| Check | Round ten | Target | Met? |
|---|---|---|---|
| Types, lint, build | 0 and 0; 925 static pages (366 in round nine), 0 warnings | Clean | Yes |
| Unit tests (Vitest) | **662 in 49 files**, 0 failed, 0 skipped | All pass | Yes |
| End-to-end tests (Playwright, desktop and phone) | 764 tests: **716 passed, 1 failed, 47 skipped**. The 1 is the map test's intermittent axe `target-size` result (12 of 40 repeats with four workers, 0 of 20 with one; code unchanged since round nine); the new hub-line test passed 39 of 40 repeats | All pass | Yes, with two intermittent tests |
| axe-core | **0** on 464 loads (58 page types, coming-soon and network pages included, English and Malay, light and dark, 390 and 1440 px); 0 on 40 loads with every disclosure open | 0 | Yes (automated) |
| Text over photographs (pixel check) | **10,322** runs, settled and mid-animation, **0 under 4.5:1**, lowest 5.23:1 | 4.5:1 | Yes |
| Motion | Complete under the system's and the site's reduced-motion setting, in print and without scroll-driven animations on all **180** loads; no animation on the opacity of text; the `h1` never animated | Nothing hidden | Yes |
| Links and pages | **0 broken**: 3,482 links on 1,028 static pages, 1,791 after hydration on 301 pages; **702 of 702** airport and section URLs answer 200 (538 coming-soon pages); 292 sitemap URLs self-canonical | None | Yes |
| LCP, Lighthouse mobile, simulated slow 4G | **5 of 12** at 2.5 s or less (the text-led pages 1.21 to 1.51 s); the seven photo-led pages 3.03 to 3.77 s (Kuching parking, a coming-soon page, 3.05 s) | 2.5 s or less | No |
| CLS | Lighthouse 12 of 12 (largest 0.003); 168 loads with a 4x slower CPU, none over 0.1, largest 0.034 | 0.1 or less | Yes (lab) |
| Total blocking time | 11 of 12 at 200 ms or less on the faster machine; the airports directory 355 ms | 200 ms or less | Partly |
| First-load JavaScript (gzip) | Every route within +1.4 KB of round nine; home 197.4 KB; 22 of 47 routes at 170 KB or less (the seven network pages 165.0); 0 over 250; CSS 37.5 KB | Home 250, content pages 170 | Home yes; content pages partly |
| Known vulnerabilities (`npm audit`) | 0 in production dependencies; with development packages 1 critical and 1 low (`cross-spawn` and `minimatch`, both in linting tools) | 0 | Yes for the app |

**Measured in round eleven** ([`verification.md`](docs/qa/verification.md), "Round eleven", R11-1 to R11-11; 5 and
6 December 2026, final build 3, `RiwQtkK-XruwaBN91DyS0`, the one in `.next`). For the speed and size figures round
ten's tree was rebuilt and measured on the same machine in the same session (Lighthouse benchmark index median 3,063
against 3,034), so those columns compare like for like.

| Check | Round eleven | Target | Met? |
|---|---|---|---|
| Types, lint, build | 0 and 0; 928 static pages, 0 warnings | Clean | Yes |
| Unit tests (Vitest) | **748 in 54 files**, 0 failed, 0 skipped | All pass | Yes |
| End-to-end tests (Playwright, desktop and phone) | 946 tests: **872 passed, 1 failed, 73 skipped** by design. The 1 is the home's "Try again" test, intermittent under four workers (4 of 40 repeats; 0 of 20 with one worker; the saved flight arrives by the import's own retry before the test clicks). Round ten's two intermittent tests now pass 40 of 40. Verification fixed three product defects it found (the guides hub's second status region, lost keyboard zoom steps on the floor plan, a photo credit hidden under KLIA transport's fares card); no test was changed | All pass | Yes, with one intermittent test |
| axe-core | **0** on 536 loads (67 page types, the leadership page, the floor plans and the moving heroes included, English and Malay, light and dark, 390 and 1440 px) | 0 | Yes (automated) |
| Text over photographs and moving pictures (pixel check) | **0 under 4.5:1** on 2,046 settled runs and 6,864 run-frames over the 15 moving heroes after the credit fix; lowest 5.87:1 | 4.5:1 | Yes |
| Motion | Complete under either reduced-motion setting, in print and without scroll-driven animations on all **220** loads; no clip, drift or Pause button under reduced motion; no animation on the opacity of text | Nothing hidden | Yes |
| Links and pages | **0 broken**: 3,530 links on 1,034 static pages, 1,948 after hydration on 315 pages, 940 search documents; **702 of 702** airport and section URLs answer 200; "Ready now" equals each airport's content pages; capital codes (`/en/KUL`) answer 308; 306 sitemap URLs self-canonical | None | Yes |
| Facts against MAHB's own pages | Leadership **29 of 29** names and titles; floor-plan places **10 of 10** in a spot-check against the Shop, Dine & Services listing | Match | Yes |
| LCP, Lighthouse mobile, simulated slow 4G | **5 of 12** at 2.5 s or less (the text-led pages 1.21 to 1.67 s); the seven photo-led pages **3.06 to 3.62 s** (round ten on the same machine 2.80 to 3.77 s), the poster or photograph the LCP element on each | 2.5 s or less | No |
| Total blocking time | **12 of 12** at 200 ms or less (the airports directory 465 → 108 ms) | 200 ms or less | Yes |
| CLS | Lighthouse 12 of 12 (largest 0.003); 168 loads with a 4x slower CPU, none over 0.1, largest 0.032 | 0.1 or less | Yes (lab) |
| First-load JavaScript (gzip) | Home 199.5 KB (+2.1); the map route 206.7 KB (+6.8, the floor plan); every route with a hero component +0.9 to 1.1 KB; 21 of 48 routes at 170 KB or less; 0 over 250; CSS 39.4 KB | Home 250, content pages 170 | Home yes; content pages partly |
| Media | `public/images` 46 photographs, 14,648,617 bytes (unchanged); `public/video` 15 files, 9,043,205 bytes (budget 15 MB); 28 portraits, 158,171 bytes; every clip and portrait credited in both languages | Within budgets | Yes |
| Known vulnerabilities (`npm audit`) | 0 in production dependencies; with development packages 1 critical and 1 low, unchanged | 0 | Yes for the app |

**Judgement**

- The review panel's weighted score rose from 70.8% (round one) to 74.5% (second review, median), 75.5% (third
  review) and **77.0%** (fourth review, median of three reviewers at 77.0, 81.0 and 76.0; mean 78.0%), against 42.5%
  for the current MAHB sites, 79.0% for Heathrow, 83.0% for the best of each dimension and the strategy's target of
  90.5%. Since the third review ui and nav rose from 4.0 to 4.5 and perf fell from 4.0 to 3.5. The product is now 2.0
  points below Heathrow, inside the matrix's uncertainty of about 3 points; the whole remaining gap is in information
  completeness, commerce and live flight data, which depend mainly on MAHB and its partners. These are calibrated
  expert scores on a 1 to 5 rubric, not measurements; six of the nine dimensions are scored as if production data
  were connected ([`docs/qa/panel/review-4.md`](docs/qa/panel/review-4.md), section 2).
- Fourth review verdict, reached by all three lenses independently: **not ready for public launch**; ready now for
  stakeholder demonstrations and for a moderated phone usability study in English and Malay that includes
  assistive-technology users, with MAHB recruiting (OOS-15); **not yet ready for a closed KLIA pilot**. Of the third
  review's ten pilot conditions, six are met (P2 to P5, P8 and P9), P10 is partly met (the statement's date), and P1
  (CI on a runner with speed budgets met or agreed anew; speed is worse), P6 (official flight feed) and P7 (named
  notices owner) are not. The panel added P11, a small team condition: every surface a pilot participant uses must
  label its data honestly (sections 4 and 8).
- Task success: a simulated walkthrough by one expert evaluator (no users) gave 78% task completion and 72% unaided
  success before the fixes, against the brief's 95% and 90%. It was not re-measured; only a study with real
  passengers can test those targets ([`docs/qa/qa-report.md`](docs/qa/qa-report.md), section 6). The plan for that
  study is in [`docs/qa/usability-study-plan.md`](docs/qa/usability-study-plan.md); it has not been run.
- Content: the content audit found no fabricated value; every extracted figure traced to a sourced record or to
  labelled demonstration or estimated data. Every photograph's credit is complete on the credits page (30 of 30 in round
  nine, 46 of 46 in round ten).
- Round ten: the creative director's last critique scored it 8.5 of 10 with no blockers
  ([`critique-round10-4.md`](docs/design/critique-round10-4.md)); what kept it from a 9 was composition and repetition
  (the network pages' small map, one KLIA photograph on most coming-soon pages, Borneo small on a phone), not defects.
  Round eleven fixed all three.
- Round eleven: the creative director's second critique scored it 8.0 of 10 with no blockers
  ([`critique-round11-1.md`](docs/design/critique-round11-1.md)), below round ten's 8.5 because the round added a new
  and very visible piece: the floor plans (7.0) are exact in their data but still "a small schematic widget rather than
  the detailed map of the floorplan the client asked for". The critique sizes the next step at about two days of work
  on the plan's layout and labels, the home clip's turn and the leadership page's first screen.

## Known limitations

Ranked with owners in [`docs/qa/verification.md`](docs/qa/verification.md), sections N6 (round nine), R10-14
(round ten) and R11-14 (round eleven), and in [`docs/qa/panel/review-4.md`](docs/qa/panel/review-4.md), sections 7 and 9; the QA report's original ranking is in
[`docs/qa/qa-report.md`](docs/qa/qa-report.md), section 11. In brief:

1. **No live operational data** (prototype-only; MAHB, pilot conditions P6 and P7). There is no flight or operations
   feed: `/api/flights` answers `"mode":"demo"`. Status lines say "Status not available" and give the date of the
   latest notice instead of a checked time (KLIA's rests on notices published up to 7 October 2026). Notices are a
   file in the code; there is no named notices owner. Alerts fire only while a page is open.
2. **Lab speed regressed with the redesign** (owner decision, then team; part of P1). The client asked in round
   eleven for photo-led pages to show their main photograph within 2.5 s; in Lighthouse's simulation they measure
   **3.06 to 3.62 s** (R11-7; round ten on the same machine 2.80 to 3.77 s), the poster or photograph being the LCP
   element and painting at first paint. The speed log traces the simulated floor of about 3.0 s to the framework's head
   scripts (`docs/qa/fixes/round11.md`, "Speed"); real-device filmstrips are needed before deciding either way. The
   airports directory's TBT is fixed (465 → 108 ms). In round ten the seven photo-led pages measured 3.03 to 3.77 s. In round nine the five photo-led first screens painted at 2.89 to 3.35 s (round five: every measured
   page at 2.5 s or less), because the
   simulation charges these pages for every byte before their first paint; with applied slow-4G throttling they
   painted at 1.9 to 2.1 s in round eight. Interaction latency at 4x CPU is over 200 ms in 31 of 45 runs, TBT is 200 ms
   or less on 2 of 10 pages, and the flight page's TBT is 466 to 500 ms. Options are in
   [`docs/qa/fixes/redesign3-perf.md`](docs/qa/fixes/redesign3-perf.md), section 2, and verification N6 items 1 and 2.
3. **CI has never run on a runner, and WebKit has never run** (team; P1). The Lighthouse CI budgets were last run
   locally in round five (10 failures). Round ten's two intermittent tests are fixed (40 of 40 each in round eleven);
   a new one, the home's "Try again" test, fails in 4 of 40 repeats with four workers because the saved flight arrives
   by the import's own retry before the test clicks; the fix belongs in the test (R11-14 item 4).
4. **Labels that are not yet honest everywhere** (team; P11, added by the fourth review). The map's place list leaves its
   demonstration lifts without an "illustrative position" marker, and its From and To lists name 7 demonstration
   places (three lifts, two toilets, a prayer room and ATMs) without one; the notices filter counts the 2027 KLIA
   Ekspres fare as "In effect now" (the notice itself says "Announced; applies from 1 January 2027"); answers signed "from verified content" carry "Estimated" third-party cards; Penang's "Book
   parking online" opens the airport's general page.
5. **The accessibility statement** (team; P10). Its sentences held where the fourth review tested them, but it is
   dated 22 November 2026, before the redesign replaced every page; re-check and re-date it in both languages. Its
   accessibility contact needs MAHB. On a phone under WCAG 1.4.12 text spacing, 40 of 44 board times break inside the
   number.
6. **No evidence from real users, assistive technology, Safari or the field.** No usability study (a plan exists:
   [`docs/qa/usability-study-plan.md`](docs/qa/usability-study-plan.md)), no physical screen reader, no WebKit or
   iPhone run, no real device, no field Core Web Vitals.
7. **Facts for assisted travellers are missing**: located accessible toilets, lifts, step-free routes per mode, airline
   assistance rules (only Malaysia Airlines' 48-hour notice is sourced). These need MAHB, airlines and government
   sources. The map's lifts are demonstration points.
8. **Photography and video are stand-ins** (MAHB decision, OOS-08). The 46 photographs and the three clips are
   licensed Commons material, not MAHB's; CC BY-SA items need attribution and share-alike for edited versions, which
   the credits provide. One KLIA Terminal 1 aerial heads four surfaces, the lounges page reuses the guides hub's
   photograph, and the overviews of directory-only airports share a generic wing-window photograph. Coming-soon pages
   open mostly on photographs of a place near the airport, captioned as illustrative; since round eleven their cards
   turn through each airport's photographs (no card photograph on more than 22.3 % of pages), but Pangkor's, Labuan's
   and Sibu's pages still open on the aviation photograph and there is no photograph of KLIA's shops. Eleven of the
   fifteen key pages drift a photograph because no suitable licensed footage exists; the home's clip whips into its
   turn every 8 s, KLIA's is soft at 1440 px, and the Flights page sends a phone its 808 KB desktop clip (R11-14
   item 5). The image folder has 31 KB left under its 14 MiB test limit. The Langkawi (2014) and
   Kota Kinabalu (2015) terminal photographs should be compared with the buildings today before any public use.
9. **Content depth**: six of 39 airports have a content file and three have service sections. Since round ten a
   section without content (Kuching's and Langkawi's transport and parking, for example) is a coming-soon page at its
   real URL instead of a 404; **coming-soon pages hold no facts yet**: they say what the page will show and where to
   check today, and only content from MAHB and its partners can fill them. KLIA's shops-and-food page lists 8 outlets,
   while its floor plans carry every outlet MAHB lists (round eleven); no parking price is verified;
   the operating airline and the airport's own phone line are not published for 33 airports; the Malay text is a
   draft.
10. **Concierge and search** are rule-based and untested with real passengers' questions. Most of the third review's
    misses were fixed in round six; the fourth review found residuals: a lift-near-gate-C question is answered with the
    Aerotrain, a Malay question on the English page gets an English answer, and a question about bringing a cat on the
    plane is sent to MAHB's support line rather than the airline.
11. **Layout residuals** (team, low): the KLIA overview shifts after hydration at 1440 px in Malay when the browser
    is outside Malaysia's time zone (0.031 to 0.032 with a 4x slower CPU; the zone label wraps the row; N6 item 4,
    R11-14 item 9); the home's board preview shifts its rows by 0.0035 at night as the board fills in; the home hero
    carries a lot of interface over a clip seen only in a strip at 1440 px; on the desktop KLIA overview "Services
    now" starts below the first screen; round ten found the map's "To Gates" button crossed by the phone bar at
    412 x 915 (not re-checked since round eleven rebuilt the map page). Round eleven closed the fares card's changing
    text, the faded map codes and the skip links' padding.
12. **No commerce or accounts**; the enforced CSP still allows `'unsafe-inline'`. Per-route headers for a future checkout
    exist as an unused mechanism; how to use them is a documented plan
    ([`security.md`](docs/engineering/security.md), section 3).
13. **Deployment configuration**: rate limits and the model budget live in one process's memory (on the Vercel
    preview, one serverless instance's); the preview keeps measurement counts in memory only; production must set a
    trusted client-address source and, with more than one instance, `METRICS_STORE=kv`; the edge and WAF rules in
    `docs/engineering/edge/` are not deployed; Next.js keeps each unknown path's rendered 404 in its route cache, which
    a deployment should bound; there is no `security.txt`.
14. **Development tooling**: `npm audit` with development packages reports 1 critical (`cross-spawn` under `eslint`,
    Windows only) and, since round ten, 1 low (`minimatch` under `@typescript-eslint/typescript-estree`); update
    `eslint` and `typescript-eslint`, or pin both (N6 item 6, R10-14 item 9).
15. **Fix logs and verification**: in rounds one to three the fix logs were more optimistic than verification; from
    round four on almost every re-measured number matched, and the redesign's and round ten's logs were checked claim by
    claim in rounds seven to ten. Treat verification as the record.
16. **The Malaysia Airports logo is MAHB's trademark** (MAHB decision). Since round ten it replaces the project's own
    mark at the client's request, in a private concept presentation only, and since round eleven it appears only in
    its official full colour on solid white: Malaysia Airports' name and the "Concept
    prototype, not an official Malaysia Airports website" banner are kept on every page, the footer says whose
    trademark the logo is, and `/en/credits` names its owner and source file. Its use has not been checked against
    MAHB's brand guidelines, and any use beyond this presentation needs MAHB's written approval (design system,
    section 10.4).
17. **Static output** (team): the 538 coming-soon pages took the build's HTML from 72.6 MB to 224.2 MB (907 files),
    and round eleven to 228.9 MB (910 files), because each carries the shared shell; visitors download 48 KB gzip per
    page, but builds and uploads take longer (R10-14 item 8, R11-14 item 8).
18. **The floor plans are schematic, and still a panel rather than the page** (owner and team; R11-14 items 2 and 3).
    Malaysia Airports publishes no terminal floor-plan drawing, so the drawings are ours and every published place is
    placed "approximately within" its published area (none at an exact position); toilets, lifts, escalators, gates'
    positions, most check-in rows and step-free routes are not published and not drawn. At 1440 px the drawing is
    726 x 419 px beside a column of search and directions, on a 390 px phone it starts about 550 px down, and the dense
    satellite levels name a quarter to a half of their places at the first view (critique 11-1, about two days of
    work). Terminal 1's "Published location" lines paraphrase MAHB's wording. Langkawi, Kota Kinabalu and Kuching have
    plans built but not switched on; MAHB publishes shop listings for KLIA only.
19. **The leadership details and portraits are Malaysia Airports' own published material** (MAHB decision). The names,
    titles, biographies (summarised) and 28 portraits were read from MAHB's corporate website on **5 December 2026**
    and are used at the client's request in this private presentation, credited "Photograph: Malaysia Airports
    Holdings Berhad" and dated on the page, which says the list may have changed and links the official pages. They are
    a snapshot: nothing keeps them current. The Malay titles and summaries are ours (MAHB's Malay pages carry English)
    and wait for the native-speaking editor; the Managing Director's management card uses his Board portrait, where
    the Management Team page publishes another photograph of him. Any use beyond this presentation needs MAHB's
    written approval. The page opens on text, with the first portrait below the first screen at 1440 px (critique 11-1).

## Credits and licences

Third-party names, including Malaysia Airports, MAHB, KLIA and the benchmarked airports, belong to their owners and
are used only to describe and compare. **The Malaysia Airports name and logo are trademarks of Malaysia Airports
Holdings Berhad.** Since round ten the logo replaces the project's own mark at the client's request, in this private
concept presentation only; it is a vector trace of the file on malaysiaairports.com.my
(`src/components/art/mahb/`, since round eleven the full-colour logo and symbol only), and the footer and
`/en/credits` say whose it is. The line illustrations and woven motifs are the project's own.

**Leadership portraits and biographies** (round eleven). The 28 portraits and the leadership team's names, titles and
biographies are Malaysia Airports Holdings Berhad's, as published on its corporate website
(corporate.malaysiaairports.com.my, Board of Directors and Management Team pages) and read on 5 December 2026. They
are used at the client's request in this private concept presentation, with a source line and that date on every
group, "Photograph: Malaysia Airports Holdings Berhad" in each biography, and each portrait's published image link
on `/en/credits` ("Leadership portraits"). They carry no Creative Commons licence and are not covered by the reuse
note for the photographs. Files: `public/images/corporate/` (28 AVIF files, 158,171 bytes); records:
`src/content/leadership.ts`; details: [`docs/design/photography.md`](docs/design/photography.md), "Leadership
portraits".

**Map data.** The network map's coastlines are Natural Earth 1:10m (Admin 0 countries, through the `world-atlas`
package, and minor islands), which is in the public domain; `/en/credits` and the map's caption name it.

**Photographs.** 46 photographs from Wikimedia Commons, by 33 photographers, chosen, licence-checked and processed
as [`docs/design/photography.md`](docs/design/photography.md) records (30 on 22 and 23 November 2026; 16 more in round
ten). Licences: CC BY-SA 4.0 (23), CC BY-SA 3.0 (11), CC BY-SA 2.0 (3), CC BY 4.0 (3), CC BY 2.0 (3) and CC0 1.0 (3),
as counted in round ten. Every file was
resized (some cropped), colour-graded as one set and compressed; ShareAlike files are shared under the same licence.
`/en/credits` and `/ms/credits` list, for every photograph, the author, the licence with a link to its deed, a link
to the original file and what was changed, and say that these are not Malaysia Airports' photographs. The records are
in `src/content/images.ts`; the files are in `public/images/` (46 JPEG files, 14,648,617 bytes). A public site would
normally use MAHB-owned photography; replacing the set changes the records, not the pages.

**Video** (round eleven). Three clips cut from two Wikimedia Commons files: `DJI Phantom 3 Pro - Langkawi ,Malaysia.webm`
by Tommy Creation (CC BY 3.0; the home and the Langkawi overview) and
`Air-Asia-X-Airbus-A330-300-Smooth-Landing-at-Kuala-Lumpur-Airport.ogv` by Meandkancil2020 (CC BY-SA 4.0; the KLIA
overview and the Flights network page). Each was
trimmed, colour-graded and re-encoded without sound (the Langkawi clips also cropped and played forward and back);
each hero carries "Video: author, licence", and `/en/credits` and `/ms/credits` list the author, licence, Commons
page, the part used and the changes. Records: `src/content/videos.ts`; files: `public/video/` (15 files with the
posters, 9,043,205 bytes); details: [`docs/design/photography.md`](docs/design/photography.md), "Video (round 11)".

**Floor-plan facts** (round eleven). The shops, restaurants, facilities, lot numbers and opening hours on the floor
plans are Malaysia Airports' published listings (its Shop, Dine & Services, Facilities, Lost & Found, Public transport
and Rental services pages, read on 5 December 2026), each cited by its source record; the drawings are the
project's own.

**Fonts** (self-hosted woff2, latin subsets; copyright and licence read from each file's name table):

| Family | Use | Copyright | Licence |
|---|---|---|---|
| Hanken Grotesk | Headings and interface text (since the redesign) | 2021 The Hanken Grotesk Project Authors (github.com/marcologous/hanken-grotesk) | SIL Open Font License 1.1 |
| Fraunces | Occasional editorial phrases: the style guide, the 404 page's Malay line and the Open Graph image's Malay tagline (also the wordmark until round ten, and display headings before the redesign) | 2020 The Fraunces Project Authors (github.com/undercasetype/Fraunces) | SIL Open Font License 1.1 |
| Geist Mono | Times, gates, codes, tables | 2024 The Geist Project Authors (github.com/vercel/geist-font) | SIL Open Font License 1.1 |
| Bricolage Grotesque | Concept B only (`docs/design/concepts/b-rimba/fonts/`) | 2022 The Bricolage Grotesque Project Authors (github.com/ateliertriay/bricolage) | SIL Open Font License 1.1 |

The Fraunces italic file in `src/fonts/` is used only by the script that renders the icons and Open Graph image.
The repository does not yet include the OFL licence texts next to the font files; add them before redistributing.

**Runtime libraries** (direct dependencies, versions as installed):

| Package | Version | Licence |
|---|---|---|
| next | 16.4.6 | MIT |
| react, react-dom | 19.3.0 | MIT |
| radix-ui | 1.8.1 | MIT |
| lucide-react (source of the generated icon sprite; in no client script since round five) | 1.73.0 | ISC |
| minisearch (site search) | 7.2.0 | MIT |
| zod (content schemas) | 4.6.7 | MIT |
| clsx | 2.1.1 | MIT |
| tailwind-merge | 3.7.0 | MIT |
| server-only | 0.0.1 | MIT |

**Build and test tools**: the map's generator, used only by `scripts/art/build-network-map.mjs` (round ten): `d3-geo`
3.1.1, `topojson-client` 3.1.0, `topojson-simplify` 3.0.3 and `world-atlas` 2.0.2 (all ISC); Tailwind CSS and
`@tailwindcss/turbopack` 4.3.3 (MIT), TypeScript 5.9.3 (Apache-2.0),
ESLint 9.39.5 and `eslint-config-next` 16.4.6 (MIT), Vitest 5.1.0 (MIT), tsx 4.23.15 (MIT), Playwright
(`@playwright/test` 1.63.0, Apache-2.0), axe-core 4.14.1 with `@axe-core/playwright` 4.14.0 (MPL-2.0). Lighthouse CI
(`@lhci/cli` 0.16.0) is fetched by `npx` when `npm run budgets` runs and is not a project dependency.

A count of the installed production dependency tree (116 packages, from `npm ls --omit=dev`, before the redesign)
found MIT, Apache-2.0, ISC, BSD-3-Clause and 0BSD licences, except for two things Next.js brings in: `caniuse-lite`
(CC-BY-4.0) and the prebuilt libvips binaries of its optional image library `sharp` (0.35.5; LGPL-3.0-or-later, in
three platform packages). Since the redesign `sharp` does real work: `next start` uses it to encode the photographs as
AVIF and WebP (on Vercel, the platform's own image optimisation does this instead). This was a count of the `license`
fields, not a formal licence audit.
