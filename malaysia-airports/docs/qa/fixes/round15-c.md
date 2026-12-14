# Round 15, stream C fix log

Spec: `docs/design/round15-spec.md` (binding; its section 10 wins over older text). Stream C owns the files
listed under C in spec 7.2. Owner decisions D-1 to D-18: every default accepted (spec 9.2). The four accepted
mockup deviations win over the spec (Help tiles 106 px on phones; the Help menu's large column titled "Get help";
the phone Transport answer card; the phone Transport controls). Each C step appends its own section below.

## C1 + C2: help centre, contact, corporate

14 December 2026 (Kuala Lumpur). Worktree `/home/user/r15-c` (branch `r15-c`, from S0's `a5472a6`). Builds
`NEXT_DIST_DIR=.next-r15c1 npx next build` (nine builds, all exit 0), served by `next start -p 3740`
(`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`), `MA_DEMO_ALERT` unset. The shell on this
branch is still round 14's (A's new header, menus, footer and bottom bar land at integration), so every
first-screen and height figure below is projected for the new shell as explained under Measurements.

### Files

| Area | File | What |
|---|---|---|
| Help centre | `src/app/[lang]/help/page.tsx` | Rewritten (spec 3.14): h1 "Help" on phones, "How can we help?" from 48 rem (one h1, two spans); one search; the 9 topics as S0's `TileGrid` (`desktop={3}`, `lines={3}`); 6 common questions; the one contact row `#contacts`; one Sources and dates. Breadcrumb JSON-LD kept |
| | `src/components/help/help-search.tsx` | Rewritten: its own pill field (52 px phone, 60 px desktop) with a short and a long hint, results link to each answer's final address (`faqHref`), no `useT` (the words come from the server) |
| | `src/components/help/common-questions.tsx` (new) | The 6 rows, the first "Delayed or cancelled? Your airline handles it ›"; the list is a round-14 `Reveal` (spec 3.1) |
| | `src/components/help/call-line.tsx` (new) | The one contact row: "Call Malaysia Airports +60 3 8777 0000 · All contacts ›" (help centre `#contacts`, and each topic's exit row with "Still need help?") |
| | `src/components/help/help-views.server.ts` | `FaqView.href` (built by `faqHref`), `whoHandles`, `supportsOf`, `faqPlaceTitle` (a moved question's page), `helpCentreTiles` (the 7 topics + Assistance and accessibility + Contact, in spec order; soft hyphen for "kebolehcapaian") |
| | `src/components/help/help-meta.ts` | Topic order, related links (one line per topic, site-tree labels), `WHO_HANDLES_FAQ` (who handles each answer), the first common question; icons and official links of the removed topics dropped |
| Help topics | `src/app/[lang]/help/[topic]/page.tsx` | Rewritten (spec 3.15): "‹ Help" back link, h1 and one line, the escalation steps (feedback only), questions as native disclosures, "Related:" line, the exit row, Sources. `contact` renders the contact page |
| | `src/components/help/faq-list.tsx` (new) | `<details id={faq.id}>` per question (h3 in the summary); the answer opens with "Who handles it: …", then the answer, the official links that cite it, its tag |
| | `src/components/help/open-on-hash.tsx` (new) | Opens the disclosure a fragment names, on load, `hashchange` and `popstate` |
| | `src/components/help/back-link.tsx` (new) | "‹ {parent}", accessible name "Back to {parent}" (help topics, contact, news article) |
| | `src/components/help/who-handles.tsx` | Links built by `faqHref` (no longer rendered; see Dead files) |
| Topics removed | `src/content/faqs.ts` | `HELP_TOPICS`: 8 topics; About this site, Privacy and Accessibility removed; their questions keep their `topic` and ids; "Baggage" relabelled "Delayed or damaged bags" / "Bagasi lewat atau rosak" (D-18); new summaries for baggage and contact |
| | `src/components/help/moved-questions.tsx` (new) | The moved questions, ids kept, as a "Common questions" block |
| | `src/app/[lang]/{about-this-prototype,privacy,accessibility}/page.tsx` | One `<MovedQuestions>` each (About this site's, Privacy's, Accessibility's) at the end of the page, before the display settings on `/accessibility` |
| Contact | `src/components/help/contact-page.tsx` (new) | Spec 3.16: h1, one line, channels as rows (group line first, tap to call), feedback site row, then `#corporate-office` (address [Estimated], "Investors: privately held since February 2025. Ownership ›"), Sources |
| | `src/app/[lang]/corporate/contact/page.tsx` | Deleted (S0.4's 308 to `/help/contact#corporate-office`) |
| | `src/components/corporate/corporate-sections.ts` | Contact's href is `/help/contact#corporate-office` |
| Corporate nav | `src/app/[lang]/corporate/layout.tsx` (new) | `<PageType type="corporate" />` (header scroll-away), `<nav data-local-nav aria-label="Corporate sections">` sticky under the header |
| | `src/components/corporate/corporate-local-nav.tsx` (new) | Client: the name (to the overview, `aria-current` there) and "Sections" (`aria-expanded`, `aria-controls`, `aria-haspopup="dialog"`); the panel: "Company overview ›", 9 tiles, "Malaysia Airports website ↗"; phone: modal (outside inert, scroll locked); Escape and outside press close and return focus; closes on navigation |
| | `src/components/corporate/corporate-nav-model.ts` (new) | Labels from the site tree, tiles from `CORPORATE_SECTIONS`, the official site from the sources registry |
| Corporate pages | `src/app/[lang]/corporate/page.tsx` | Company overview (spec 3.25): h1 "Malaysia Airports", one line, desktop still (KLIA T1 aerial), 9 tiles, In numbers (three figures as a list, one tag, "As of"), Latest news (3), Sources, credits line |
| | `src/app/[lang]/corporate/{about,leadership,network,business,sustainability,careers,news,governance}/page.tsx`, `news/[slug]/page.tsx` | Rewritten per spec 3.26 (details under Decisions) |
| | `src/components/corporate/{corporate-title,fact-rows,news-rows,corporate-disclosure,switch-on-hash,page-sources,corporate-sources}.tsx/ts` (new) | Title block with breadcrumb JSON-LD; fact rows (label, value, note, one tag); whole-row news links; the closed disclosure; the Leadership switch opened by a fragment; the one Sources and dates wrapper (`data-block="sources"`); source groups |
| | `src/components/corporate/{leader-card,milestone-list}.tsx` | Leader tile title in ink, the appointment moved into the biography sheet, no per-card sources; milestones carry one tag |
| Words | `src/lib/i18n/features/help.ts` | `helpPages` (centre, topic, contact) EN and MS (Malay drafts) |
| | `src/lib/i18n/features/corporate.ts` | `corporatePages.round15` EN and MS (Malay drafts); Business and Sustainability leads cut to one sentence |
| Styles | `src/app/styles/r15-c.css` | Help centre, rows, topic, FAQ, contact, corporate local nav and panel, corporate blocks, switch, forced-colours and contrast rules |
| Tests | `e2e/round15-content.spec.ts` (new) | See Tests run |
| | `e2e/corporate.spec.ts`, `e2e/guides.spec.ts` | The corporate and help journeys rewritten for the new pages (same intent: h1s, navigation, axe, biographies by keyboard, Malay, 360 px) ; the old file:line → new file:line mapping, and the assertions removed on purpose with their spec rows, are in `round15-verify.md` (V1-05) |

### Decisions taken (spec "should" items and gaps)

1. **Contact stays under `[topic]`.** `/help/contact` is the `contact` slug of the topic route, rendered by
   `ContactPage`, so no new route file and the static params stay as they were.
2. **Topic h1 is `type-display-md`, the help centre's and corporate h1s `type-display-lg`.** The topic pages
   are third level; the smaller title keeps the first questions on the phone's first screen.
3. **Official links move into the answer that cites them** (spec 3.14 "each link moves into its topic"); the
   rest sit on the topic's "Related:" line. No topic keeps an "Official pages" block.
4. **The contact page drops the group-line note** (it repeated the h1's line) and the label of the MYairports
   row (its name is the row); the other channels keep their notes. This put the page inside its 2,000 px.
5. **Leadership switch is a CSS radio group** (S0's `.switch-group`): Board by default, Management on the
   second option, both panels in the HTML, working without JavaScript; a fragment to a card in the other
   panel flips it (`SwitchOnHash`). Labels "Board (11)" and "Management (18)".
6. **The Board grid is 4 columns from 50 rem** (was 6). Eleven portraits in three rows; with 6 columns the
   desktop first screen counted 21 choices against 18. Two columns on phones as before.
7. **A leader's appointment date moved into the biography sheet**; the tile shows name and role (small-print
   budget). Sources are the page's one Sources and dates.
8. **Media centre: news first, then the latest 3 traffic periods; the rest and the release pattern are in
   "All {n} periods"**, closed (spec: one screen of news before the statistics).
9. **Our airports: the Senai, Kerteh and Tanjung Manis note sits right under the classification sentence** it
   qualifies (it was after the list); "How busy" keeps its 4 figures (CM-T5) with one "Figures as of" line.
10. **`PageSources`** wraps S0's `SourcesDisclosure` in `data-block="sources"`, so the budget script counts
    Sources as one group on every C page.
11. **Reveal (spec 3.1)** on the help centre's common questions and the Board grid (blocks below the fold
    rise in; nothing in view is hidden). Not on the Management grid: it is not displayed when the page hydrates.
12. **"kebolehcapaian" in a phone tile.** The word is wider than a 106 px tile, so the Malay Help grid stood 7 px
    off the screen even at normal spacing (15 px with WCAG 1.4.12 spacing). The help centre's tile label gets a soft
    hyphen ("kebolehcapai-an" when it breaks; `Tile` names the link without it), and the tile names of the Help,
    Company overview and Sections panel grids get `overflow-wrap: anywhere` as a last resort (r15-c.css; no effect
    where words fit). The search hint ends in an ellipsis. The general fix belongs in S0's dictionary and
    `.tile-name` (Requests 2).
13. **In numbers is a list**: three `li` with a decorative dot (`content: ' · ' / ''`), so a screen reader
    hears three figures instead of "2025" run into "39".
14. **A phone number is a 44 px tap target** (round D, D-15): the contact page's tel links and the contact row's
    number are `inline-flex` with a 44 px minimum height and negative block margins, so rows keep their height.
    D-15's number "in the first phone screen" is now the Contact tile (spec 3.14 puts the contact row after the
    common questions); the number is the first row of the contact page, in its first screen.
15. **Search results name a moved question's new page** ("Assistance and accessibility", "Privacy", "About this
    prototype": `faqPlaceTitle`), not the removed topic's id.
16. **One heading step on every C page**: Governance's card titles and the article's "Airports in this story" are
    h2s at the section size (24 px), like every other h2.
17. **The article's "Airports in this story" sits inside the story block** (one group with the story it belongs to).
18. **Feedback's steps link to their answers on the page** ("Read the answer", which opens it); the first step
    carries the Suggestion tag (it is advice, not a published rule).
19. **Dead files are left in place** for integration to delete (other branches may still import them before
    the merge): see Dead files.

### Measurements

Budget script: S0's `scripts/qa/round15-budgets.mjs` run from a scratch copy with one fix (closed `<details>`
content counted as visible; see Requests) and four extra fields (first-screen choices inside `main` and inside
the local nav, the worst small-print runs in `main`). Pages: the 12 corporate pages, `/help`, `/help/contact`,
the 7 topics with questions; EN and MS; 390 and 1440. Because the shell is round 14's (footer 1,818 px on a
phone; desktop header 17 controls, phone 7), the figures are projected for the new shell:

- **H\*** = page height − footer height + 700 (EN) or 760 (MS), the new footer's budget on a phone.
- **Choices** = choices in `main` + 8 (phone) or 10 (desktop) for the new shell + the local nav's.

| Page | H\* phone EN | H\* phone MS | Choices phone EN / MS | Choices desktop EN / MS | Groups (max) | 12 px / 14 px muted runs in main (max) | Type sizes (max) |
|---|---|---|---|---|---|---|---|
| `/help` | 2072 / 2600 | 2192 / 2800 | 18 / 21, 18 / 21 | 20 / 25, 20 / 25 | 4 | 0 / 0 | 5 |
| `/help/contact` | 1997 / 2000 | 2132 / 2150 | 14 / 15, 14 / 15 | 16 / 18, 16 / 18 | 3 | 0 / 1 | 6 |
| `/help/flights` | 1583 / 2200 | 1818 / 2350 | 18 / 15, 16 / 15 | 21 / 18, 21 / 18 | 5 | 0 / 0 | 5 |
| `/help/baggage` | 1500 / 2200 | 1648 / 2350 | 17 / 15, 17 / 15 | 23 / 18, 23 / 18 | 5 | 0 / 0 | 5 |
| `/help/lost-property` | 1518 / 2200 | 1620 / 2350 | 16 / 15, 16 / 15 | 22 / 18, 22 / 18 | 5 | 0 / 0 | 5 |
| `/help/terminals` | 1464 / 2200 | 1518 / 2350 | 17 / 15, 17 / 15 | 27 / 18, 26 / 18 | 5 | 0 / 0 | 5 |
| `/help/parking-transport` | 1484 / 2200 | 1591 / 2350 | 17 / 15, 16 / 15 | 27 / 18, 26 / 18 | 5 | 0 / 0 | 5 |
| `/help/feedback` | 2074 / 2200 | 2349 / 2350 | 10 / 15, 10 / 15 | 15 / 18, 14 / 18 | 3 | 0 / 0 | 6 |
| `/help/scams` | 1685 / 2200 | 1793 / 2350 | 17 / 15, 17 / 15 | 20 / 18, 20 / 18 | 4 | 0 / 0 | 5 |
| `/corporate` | 2346 / 2550 | 2434 / 2750 | 19 / 21, 19 / 21 | 21 / 25, 21 / 25 | 3 | 0 / 2 | 6 |
| `/corporate/about` | 4862 / 5300 | 5151 / 5700 | 12 / 15, 12 / 15 | 14 / 18, 14 / 18 | 3 | 0 / 0 | 6 |
| `/corporate/leadership` | 3810 / 4150 | 3871 / 4450 | 14 / 15, 14 / 15 | 18 / 18, 18 / 18 | 2 | 0 / 0 | 4 |
| `/corporate/network` | 3315 / 4350 | 3626 / 4700 | 13 / 15, 11 / 15 | 17 / 18, 16 / 18 | 2 | 0 / 0 | 6 |
| `/corporate/business` | 2400 / 2650 | 2689 / 2850 | 11 / 15, 11 / 15 | 14 / 18, 13 / 18 | 3 | 0 / 0 | 4 |
| `/corporate/sustainability` | 2356 / 2750 | 2482 / 2950 | 10 / 15, 10 / 15 | 12 / 18, 12 / 18 | 1 | 0 / 0 | 6 |
| `/corporate/careers` | 1510 / 1750 | 1531 / 1900 | 12 / 15, 13 / 15 | 17 / 18, 17 / 18 | 4 | 0 / 0 | 6 |
| `/corporate/news` | 3206 / 3350 | 3333 / 3600 | 15 / 15, 15 / 15 | 18 / 18, 18 / 18 | 2 | 0 / 0 | 6 |
| `/corporate/governance` | 2422 / 2900 | 2523 / 3100 | 13 / 15, 13 / 15 | 18 / 18, 18 / 18 | 3 | 0 / 0 | 6 |
| `/corporate/news/klia-aerotrain-returns` | 1934 / 2550 | 2060 / 2750 | 13 / 15, 13 / 15 | 16 / 18, 15 / 18 | 5 (4 from build 9) | 0 / 0 | 6 |

Run on build 7 (`budgets5.json`, 76 measurements), with the article, overview and help centre re-measured on
build 9. "Groups" counts the shell as one, and the round-14 footer where it reaches the first screen (help topics,
desktop article). Over a limit:

- **Help topics, first-screen choices** (phone 16 to 18 against 15, desktop 20 to 27 against 18) and groups (5
  against 4 on the shorter topics): see Requests 4. Their heights are 1,464 to 1,818 against 2,200 / 2,350.
- **BU-6e "no two controls link the same path" (a fragment does not make a path distinct)**: flagged on the help
  centre (the Flights, Delayed bags and Lost property tiles and the common questions that answer inside those
  topics), About (its 5 "On this page" chips are same-page anchors), Governance desktop ("Ownership and board ›"
  and "Operating Agreements ›", both on About), Feedback (the two steps' "Read the answer", same-page anchors) and
  the overview phone ("Our airports" tile and "Our airports ›"). Every one of these is a block the spec places
  (3.14 rows 2 and 3, 3.25 row 4, 3.26 About and Governance); see Requests 9.
- **BU-7b one photograph on the first screen**: Leadership shows 4 portraits (spec 3.26 keeps the round-14 4:5
  portraits and round 12's "faces on the first screen"); see Requests 9.
- Everything else that the raw script fails on these pages is the round-14 shell (footer 1,818 px, header menus,
  the shell's 12 px runs): small print inside `main` is 0 on every page (one 14 px muted run on Contact and two on
  the overview, the "As of" and credit lines).

Screenshots (390 x 844 and 1440 x 900, deviceScaleFactor 1, light, reduced motion) of `/en/help`, `/ms/help`,
`/en/help/flights`, `/en/help/contact`, `/en/corporate`, `/en/corporate/about` and `/en/corporate/leadership`
(build 8, plus `/ms/help` and `/ms/corporate` on build 9), looked at and compared with the mockups
`help-phone.png` and `help-desktop.png`: the help centre matches the mockup block for block
(title, pill search, 3 x 3 tiles of 106 px on the phone and 104 px from 48 rem, Common questions with the first row
"Delayed or cancelled? Your airline handles it", the contact row); the differences are the round-14 header and
bottom bar (A's) and the BM switch the mockup shows in the banner (A's).

### Tests run

- `npx tsc --noEmit` (after `next typegen` into a scratch dist): 0 errors. `npx eslint` on every changed file: 0.
- `npx vitest run`: 83 files, **1,189 / 1,189 passed** (build 9's code).
- `e2e/round15-content.spec.ts` + `e2e/corporate.spec.ts` + `e2e/guides.spec.ts`, both projects, 2 workers, on
  build 9: **182 / 182 passed** (2.0 min). The help-centre tests also passed 3 times in a row (`--repeat-each 3`,
  18 / 18) after the Reveal wait was added.
- `round15-content.spec.ts` (91 tests per project) covers: PG-T3 (9 tiles, order, names, hrefs, equal 106 / 104 px,
  EN and MS), the title and search, the common questions and `#contacts`, PG-T13 (no 308, fragments on the page),
  no-JS links; the 7 topics' structure, D-18, a fragment opening its answer with "Who handles it", the feedback
  steps, the moved questions' ids and the 308; the contact page and CM-T4's landing in view; LN-T1 on the 9
  corporate pages and an article (one local nav, no disclaimer card, no eyebrow, at most one Sources, no
  "N sources"), LN-T2 (panel, 9 tiles, Escape returns focus), LN-T3 (scroll states); the overview's tiles on the
  first screen, Our airports' 4 figures, About's closed lists, chips and registration number, the Leadership switch
  with and without JavaScript, the media centre, the article, Business, Careers, Malay; WCAG 1.4.12 text spacing
  and 125 % text on 8 pages (no sideways scroll, nothing clipped, equal tiles and cards); and the replacements
  listed below.
- `corporate.spec.ts` and `guides.spec.ts` (C's): the corporate and help journeys rewritten for the new pages,
  keeping their checks: axe on every corporate page (and on the open Sections panel), one h1 each, the current page
  marked, biographies by keyboard (focus to Close, Escape back), committees linked to the cards, Malay, 360 px with
  no sideways scroll; the help search (its result names the question's page: a moved question says "Assistance and
  accessibility", not the raw topic id `accessibility`, a bug found by the test and fixed), a deep link opening its
  answer, the feedback steps, D-15 (below).
- Specs of other streams that touch C's pages, desktop project, build 5 (13 files) and build 8 (5 files): results
  under Expected failures. The build-8 run timed out at 201 of 220 tests (the machine's load was 12 on 4 CPUs);
  the 19 not run are `round14-type.spec.ts` from line 195 on, which do not read C's pages.

### Expected failures in other streams' specs

All are tests of blocks that spec 3.14 to 3.26 removes or changes; each has a replacement in C's specs.

| Test (owner) | Why it fails now | Replacement |
|---|---|---|
| `e2e/round14-proportion.spec.ts:229`, `:259`, `:274` on `/help`, `/corporate`, `/corporate/about`, `/corporate/leadership`, `/corporate/news` (A; 15 tests) | It waits for round-14 grids by `data-proportion` (help-topics, help-contacts, corporate-sections, news-teasers, corporate-facts, news, leadership-committees) that are gone or are S0's `TileGrid` now | `round15-content.spec.ts` "C1/C2 text spacing (WCAG 1.4.12) and 125 % text" (8 pages x 2 modes: equal tiles, area cards and leader cards, nothing clipped, no sideways scroll) and the equal-height checks in PG-T3 and Business |
| `e2e/round14-motion.spec.ts:414` on `/en/help` (A) | Its grid `#contacts ul[data-reveal]` (the contact list) is gone; `#contacts` is the one contact row | "Reveal: the common questions rise in when scrolled to and end visible with no inline style". M-T2 (`:320`) on `/en/help` and `/en/corporate/leadership` passes again (Reveal on the common questions and the Board grid) |
| `e2e/motion-round11.spec.ts:55` and `:187` for `/en/corporate` (A) | The overview has no hero clip or Pause any more: a desktop still only (spec 3.25 row 2, BU-7a) | LN-T1 and PG-T3 for the overview in `round15-content.spec.ts`; the overview test in `corporate.spec.ts` |
| `e2e/ask-round4.spec.ts:33`, its help step only (A) | It opens the FAQ as a `button[aria-expanded]`; the answers are native disclosures now | "one fact, one answer: the Long Term Car Park answer repeats the parking page line" |
| `e2e/round14-type.spec.ts:165`, corporate half (A) | The corporate tab row is gone | "the current page in the Sections panel keeps an ink mark, in forced colours too" |
| `e2e/round14-type.spec.ts:310` (A) | The help centre has 1 visible section h2 now (the test wants more than 5) | "one heading step: every visible h2 of a page the same size, above body size" on 12 C pages (this found Governance's two card titles at 21 px against 24 px and the article's at 18 px; all 24 px now) |
| `e2e/round14-type.spec.ts:337` (A) | The corporate tabs (one row at 1280 and 1440 px) are gone | LN-T1 (two items) and LN-T2 |
| `e2e/screens-round13.spec.ts:150` (B) | The Board grid is 4 columns at 1440 (decision 6), not 6 | "the Board grid keeps its columns at 100 % text: 2 on a phone, 4 at 1440" |

Also failing on this branch but not caused by C (pages C does not touch): `round14-motion.spec.ts:320` and `:414`
on `/en/kul` and `/en/kul/facilities`, `screens-round13.spec.ts:98` (board times under text spacing),
`ask-round6.spec.ts:417` (the sitemap lists `/transit`, `/accessibility/statement` and `/kul/meeting`, pages other
steps build). `round15-foundation.spec.ts`, `round15-redirects.spec.ts`, `logo-round11.spec.ts`,
`polish-round5.spec.ts` and the rest of the 13 files passed on build 5 where they read C's pages.

### Requests for integration

1. **S0, budget script**: `hiddenByAncestor` does not treat the content of a closed `<details>` as hidden
   (Chromium lays it out under `content-visibility: hidden`), so a closed Sources and dates or a closed answer
   counts as small print and as choices. Add
   `if (node.tagName === 'DETAILS' && !node.open && child && child.tagName !== 'SUMMARY') return true;`.
2. **S0, `.tile-name`** (globals.css): `overflow-wrap: anywhere` (or a soft hyphen in "kebolehcapaian"), so no
   tile grid overflows with WCAG 1.4.12 spacing; C has it scoped to its three grids in r15-c.css (remove then).
3. **A, footer on short pages**: the root layout's `main` minimum height lets the footer into the first desktop
   screen on short pages (help topics), so its links count as first-screen choices (desktop topic figures
   above include 4 to 9 footer links).
4. **Lead, help topic first screen**: spec 3.15 sets phone ≤ 14 and desktop ≤ 18, but a topic's closed
   questions are its content: with the new shell's 8 controls, "‹ Help" and 6 to 9 visible questions the phone
   count is 16 to 18. Proposed: count a topic's question list as its answer group (like a directory's tiles) or
   set the topic limits to 18 / 22. Nothing else on those pages is a choice.
5. **A, dictionary scope**: add `helpPages` to `SCOPED_NAMESPACES` if the scoped client dictionary needs it
   (C's client components take their words from the server today, so nothing breaks without it).
6. **Integration, local nav styles**: `.corp-nav` (C) and B's airport local nav are two copies of the same
   frosted bar; merge them into one rule set in I1.
7. **Integration, `PageCredits`**: C renders the overview's credits line itself (`<PageCredits ids>` at the end
   of `main`); if A3's layout slot lands, move it there.
8. **Integration, dead files**: delete the files listed below once no branch imports them.
9. **Lead and S0, BU-6e and BU-7b against the spec's own blocks**: BU-6e treats a same-page anchor (About's
   "On this page" chips, Feedback's "Read the answer") and two fragments of one page (Governance's "Ownership and
   board ›" and "Operating Agreements ›", spec 3.26) as repeats, and the help centre's tiles plus its common
   questions (3.14 rows 2 and 3, as in the mockup's first phone screen) as repeats of the topic paths; BU-7b counts
   Leadership's portraits as photographs. Proposed: BU-6e ignores links to the page itself and links whose
   fragments differ when the spec places both; BU-7b ignores `[data-leader-tile] img` (portraits are the content).
10. **S0, budget script (repeat of 1)**: groups count the footer when it reaches the first screen; with A's new
    footer this should be rechecked on the help topics and the article (desktop).

### Dead files (no importer left on this branch)

`src/components/corporate/{brand-statement,business-area-card,contact-channel-list,fact-list,link-out-card,
missing-fact,media-list,prototype-note,section-index,traffic-table}.tsx`, `contact-views.server.ts`,
`corporate-images.ts`; `src/components/help/{escalation-ladder,faq-accordion,copy-link-button,official-links,
who-handles}.tsx`. `corporate-header.tsx`, `corporate-nav.tsx` and `tabs-scroller.tsx` are still used by
Privacy, Terms and About this prototype (C5).

### Unfinished

- The help topic pages' first-screen choices and groups are over the measured limits (Requests 4, lead decision).
- BU-6e and BU-7b conflicts above (Requests 9, lead or S0 decision).
- The new shell, footer and bottom bar are A's: every projected figure above should be re-measured at I1.
- Malay strings added in `helpPages` and `corporatePages.round15` are drafts for review.
- C5 (About this prototype, Privacy, Terms, Credits) still uses `corporate-header.tsx`; the moved questions sit at
  the end of those pages until C5 places them.

## C3 + C4: travel notices and travel guides

14 December 2026 (Kuala Lumpur). Worktree `/home/user/r15-c` (branch `r15-c`, after C1 + C2's `4165063`). Builds
`NEXT_DIST_DIR=.next-r15c2 npx next build` (seven builds, all exit 0), served by `next start -p 3741`
(`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`), `MA_DEMO_ALERT` unset (default `home`, so the
demonstration strip shows on `/notices`). The shell is still round 14's on this branch, so heights are projected
as in C1 + C2 (H\* = page height − footer + 700 EN / 760 MS) and, where it decides a budget, also with the footer
A3 measured on its branch (650 EN / 666 MS folded, `round15-a.md`).

### Files

| Area | File | What |
|---|---|---|
| Notices page | `src/app/[lang]/notices/page.tsx` | Rewritten (spec 3.17): `<PageType type="notices">` kept; h1 (site tree label) and one line; the list at once, grouped by place (`data-block="notices"`); "Past notices (n)" closed; S0's demonstration panel after the list (`data-block="demo-alert"`, `#demo-critical-alert`); one Sources and dates grouped by place (HO-4); breadcrumb JSON-LD |
| | `src/components/airport/notices-browser.tsx` | Rewritten: one `<section>` per place with an h2 `#notices-{place}` (`notices-kul`, `notices-pen`, …); the place select and severity chips only above `NOTICE_FILTER_THRESHOLD` (10) notices, with the polite count only then |
| | `src/components/airport/notice-list.tsx` | The compact rows redesigned (one card of native disclosures): severity icon at the start of the title plus its word for screen readers ("Alert" stays visible on a critical notice); one line of dates and state with **every date in a no-wrap span** and separators that trail their part (no date split across lines at 390, no line starting with a dot); opened: text, where it applies, severity, updated, one Official tag (a Demo tag sits on the closed line only; no Estimated tag, round 6); new props `rowSources` (sources go to the page's Sources and dates), `showScope` (Past notices), `announceCount`; `data-notice-id` on every row (BU-6f); the state at build time in the server HTML |
| | `src/components/airport/notice-utils.ts` | `NoticeView.stateAtBuild`, `noticePlace`, `groupNoticesByPlace` |
| | `src/components/airport/notice-views.server.ts` | `stateAtBuild` from `BUILD_TIME`; `SITE_NOTICE_IDS` (`prototype-demo-data`), `NOTICE_PLACE_ORDER` (network, the main airports, the registry), `noticesByPlace` (current by place, past = ended at the build) |
| Index | `src/app/[lang]/guides/page.tsx` | Rewritten (spec 3.18): h1 "Travel guides" and one line; the 12 tiles; no photograph, Pause, CC0 credit, scope chips, promo cards or legend; no `I18nPageScope` (server only, so `guidePages` is not sent) |
| | `src/components/guides/guide-tiles.tsx` (new) | 4 groups under small h2s (the Travel guides menu's column titles, plus "Changing planes"), each a list of S0-styled `.tile`s: icon, the guide's label in reserved lines (2 EN, 3 MS), the step count; 3 columns on phones, one 7-column subgrid from 64rem (5 + 2, then 4 + 1) so all 12 are on the first desktop screen; round-14 `Reveal` on each group (a group in view is left as it is) |
| Guide | `src/app/[lang]/guides/[topic]/page.tsx` | Rewritten (spec 3.19): "‹ Travel guides" (C1's `BackLink`); h1 = the guide's site-tree label (P11: "Packing and bags"), the summary as the one line; desktop still for the 3 guides with a truthful photograph, credited by `PageCredits` at the end; sections with numbered steps; "At specific airports" as closed rows by airport ("At KLIA (2)") at natural height; "For your airport" and "Related" lines; one Sources and dates (step sources as "Step 4: …", note sources as "At KLIA: …") with "Checked 16 November 2026" above it |
| | `src/components/guides/guide-step-list.tsx` (new) | `GuideStepList`: one card of rows per section; number beside the title on phones (the text gets the card's full width), in its own column from 48rem; the step's one tag closes the row, with "Applies to: …" when the section's steps differ; `AppliesTo` once under the heading when every step shares it (Security: "International flights" once); section and step ids are the bare content ids (`before-you-leave`, `meeting-point`); the Arriving guide's `#meeting-point` step adds "Meeting someone at: KLIA › Penang › Kota Kinabalu ›" (S0's `meetingLinks`) |
| | `src/components/guides/guide-meta.ts` | `GUIDE_INDEX_GROUPS`, `GUIDE_NOTE_EXCLUDE` (Departing: the 4 merged KLIA notes and the 2 parking notes) |
| | `src/components/guides/guide-views.server.ts` | `guideIndexGroups`, `guideLabel`, `guideNode`, `airportNoteGroups`, `guideAirports` ("For your airport": main airports offering Facilities = KLIA, Penang, Kota Kinabalu), the note's airport slug, the exclusions |
| Content | `src/content/guides.ts` | D-18: the guide "Baggage" is "Packing and bags" / "Mengemas dan bagasi" (title too, so search and the concierge agree). Departing step 5 carries the merged KLIA notes' extra detail (the Contact Pier, the unconfirmed domestic link of the A and B gates, time for waiting and walking, the buses when the Aerotrain is closed) and their extra source `kliainfo-domestic-departures`, EN and MS |
| Words | `src/lib/i18n/features/guides.ts` | `guidePages.r15` EN and MS (Malay drafts): lead, Changing planes, `{section} at {airport}`, At {airport}, For your airport, Related, step and note source labels |
| | `src/lib/i18n/features/help.ts` | `helpPages.notices` EN and MS: lead, Past notices |
| | `src/lib/i18n/features/corporate.ts` | About this prototype, Known limitations: "Flight information on this site is simulated. …" (EN, and MS "Maklumat penerbangan di laman ini adalah simulasi."): the removed notice's words on the provenance page (CM-T8 keeps finding the record) |
| Help (C1 fix) | `src/app/[lang]/help/page.tsx` | The help tiles pass `name={tile.label}`, so S0's `Tile` adds no aria-label to the soft-hyphenated Malay label: axe's label-content-name-mismatch failed on `/ms/help` (`screens-round13.spec.ts:255`, light and dark) |
| Styles | `src/app/styles/r15-c.css` | C3 (notices) and C4 (index, guide) sections |
| Tests | `src/components/airport/notices-browser.test.tsx` (new), `notice-views.server.test.ts` (+3), `src/components/guides/guide-views.server.test.ts` (new) | See Tests run |
| | `e2e/round15-content.spec.ts` | C3, C4 and replacement describes; the text-spacing describe covers `/ms/notices`, `/en/guides`, `/ms/guides`, `/ms/guides/departing` (tiles equal within each group) |
| | `e2e/guides.spec.ts` | The guide journeys rewritten for the new index and template (same intent: names, steps, tags, airport notes, axe, Malay) |

### Decisions taken (spec "should" items and gaps)

1. **Past notices are decided at build time** (`BUILD_TIME`): a notice that ends after the build stays in its place
   and says "Ended" once the browser's clock passes its end; no row moves after load (no layout shift), and the
   server HTML already states where each notice stood (`stateAtBuild`), so the state is there without JavaScript.
2. **The state is words on the date line, not a chip**; parts wrap whole and separators trail them. The round-14
   split ("Announced; applies from 1 / January 2027") cannot recur: each date is one no-wrap span (unit and e2e).
3. **The site disclaimer leaves the list but not the site** (spec 4.6 HC-NO5): `prototype-demo-data` stays in the
   content (the airport status line and the providers skip it by id) and its words are on About this prototype.
4. **Filters stay in code** and appear by themselves above 10 notices (HC-NO4), unit-tested with 11.
5. **Place headings are h2 at 19 px** (`type-title-md`) over one card per place; the page's spacing was tightened
   to meet its 1,850 px (below) without cutting a block.
6. **Departing**: 4 KLIA notes merge into steps 4 and 5 (step 4 already said Level 5; step 5 takes the extra
   detail); the 2 parking notes leave (their facts are in the KLIA Long Term Car Park and Penang Premium Parking rows
   of the parking pages: "complimentary shuttle every 10 minutes", "Level 3 … link bridge … RM76"). That leaves
   **5 notes: At KLIA (2), At Penang (1), At Kota Kinabalu (1), At Kuching (1)**; the spec's "At KLIA (3)" counted
   KLIA's 7 notes less the 4 merged ones without the parking note it also moves.
7. **A guide's h1 is its site-tree label** (P11: "Departing", "Hidden disabilities"); the content title is no
   longer shown; the `<title>` is "{label}: Travel guides" (as C1's help topics).
8. **Steps are numbered through the guide** (1 to 6 on Departing), so "Step 4" in Sources and dates is unambiguous.
9. **Each step's tag closes the step** (title, text, then the tag): with the tag beside the title, 4 tags reached
   the first desktop screen on 7 guides (BU-6b ≤ 3); now the 4th tag starts at 941 px or lower on every guide at
   1440, in both languages (`tags.cjs`, e2e "BU-6b").
10. **Section and step ids are the bare content ids**: the concierge's `/guides/<slug>#<section>` links (30 per
    language that landed at the top, S0.1's finding) now land; a unit test proves the ids are unique per guide.
11. **Related comes before Sources and dates**: 3.1 and HO-4 put Sources at the end of `<main>` (3.19's table lists
    Related after it); the "Checked" date sits in the Sources block, one line above the disclosure.
12. **The desktop still is kept** for Departing, First time flying and Arriving (spec "keeps one still if it is
    credited"), with the credit line at every width, as C1's company overview does.
13. **Index tiles are named by their visible words** ("Departing 6 steps", WCAG 2.5.3); "Ketidak­upayaan" carries a
    soft hyphen, which the computed name leaves out (checked with Playwright), so no aria-label is needed.
14. **Tiles reserve name lines in `lh`** (2 EN, 3 MS), so all 12 are equal at 100 % text; with text spacing or
    125 % text they stay equal within each group (RT-2: equal sizes are per grid).
15. **"For your airport"** lists the main airports whose hub holds more than flights (offers Facilities), computed
    from the site tree's data: KLIA, Penang, Kota Kinabalu. Phones put its label on its own line.

### Measurements

Budget script: the scratch copy with C1's closed-`<details>` fix, `--pages=/notices,/guides` and the 11 guides,
`--langs=en,ms --widths=390,1440 --airports=none`, 52 measurements (`budgets-c2b.json`). Today = S0.1's baseline.

| Page | Today 390 EN | H\* 390 EN / MS (700 / 760) | With A's footer (650 / 666) | Budget EN / MS | Choices phone / desktop (projected) | Tags on 1st screen 390 / 1440 |
|---|---|---|---|---|---|---|
| `/notices` | 4,538 | 1,895 / 2,042 | **1,845 / 1,948** | 1,850 / 2,000 | 12 / 14 (≤ 15 / 18) | 0 / 0 |
| `/guides` | 9,867 | **1,909 / 2,106** | 1,859 / 2,012 | 2,550 / 2,750 | 18 / 22 (≤ 21 / 25) | 0 / 0 |
| `/guides/departing` | 11,363 | **3,196 / 3,406** | | 4,300 / 4,600 | 9 / 11 (≤ 14 / 18) | 2 / 3 |
| `/guides/security` | 7,909 | **3,435 / 3,816** | | 4,950 / 5,300 | 9 / 11 | 2 / 3 |
| `/guides/first-time` | 10,788 | **3,775 / 4,153** | | 4,500 / 4,850 | 9 / 11 | 3 / 3 |
| `/guides/check-in` | 8,560 | **3,170 / 3,587** | | 4,500 / 4,850 | 9 / 11 | 3 / 3 |
| `/guides/baggage` | 7,613 | **3,082 / 3,586** | | 4,500 / 4,850 | 9 / 11 | 3 / 3 |
| `/guides/immigration-customs` | 13,010 | 4,530 / 4,985 | 4,480 / **4,891** | 4,500 / 4,850 | 10 / 12 | 1 / 2 |
| `/guides/arriving` | 14,157 | 4,837 / 5,365 | **4,787 / 5,271** | 4,500 / 4,850 | 10 / 12 | 1 / 2 |
| `/guides/families` | 7,165 | **2,879 / 3,180** | | 4,500 / 4,850 | 9 / 11 | 2 / 3 |
| `/guides/reduced-mobility` | 7,757 | **3,307 / 3,613** | | 4,500 / 4,850 | 9 / 11 | 2 / 3 |
| `/guides/neurodivergent` | 7,906 | **3,297 / 3,538** | | 4,500 / 4,850 | 9 / 11 | 3 / 3 |
| `/guides/older-travellers` | 7,192 | **2,859 / 3,047** | | 4,500 / 4,850 | 9 / 11 | 2 / 3 |

Every page: groups 2 or 3 (≤ 4), no 12 px run inside `main`, at most 2 runs of 14 px muted text per screen (the
"Checked" date and a demo panel line), at most one tag per row, 4 to 6 type sizes, 1440/390 height ratio 0.45 to
0.71, h2 count 3 to 6. Over budget: **Arriving** (+287 EN, +421 MS with A's footer) and **Immigration and customs
in Malay** (+41); see Requests 3. `/guides` at 1440 counts 22 choices in `main` with the round-14 footer in its
first screen (the page is 1,369 px tall); its own 12 tiles and the 10 shell controls make 22 of 25 (Requests 5).

Screenshots (390 × 844 and 1440 × 900, deviceScaleFactor 1, light, reduced motion), looked at:
`/en/notices`, `/ms/notices`, `/en/guides`, `/ms/guides`, `/en/guides/departing` (and full page), `/ms/guides/departing`,
`/en/guides/security`, `/en/guides/arriving` (and `#meeting-point`), `/en/notices#notices-kul`, in
`scratchpad/r15/build/c/c2final/` and `c2shots/`. There is no mockup of these pages; they follow the help mockup's
language (title and one line, white cards of rows on the page colour, S0's tiles, one Sources and dates): the index
shows its 12 equal tiles under 4 headings, all on the first screen at 1440; the notices' first phone screen shows
three places with their notices under the demonstration strip; a guide opens on "‹ Travel guides", its label and
one line, then numbered steps.

### Tests run

- `npx tsc --noEmit` (route types from `next typegen` in a scratch dist): 0 errors. `npx eslint` on every changed
  file: 0. `npx vitest run`: 85 files, **1,202 / 1,202** (an earlier full run timed out once in
  `concierge/engine.test.ts`'s property test while the budget script was running; it passes alone and in the
  full run on an idle machine).
- New unit tests: `notices-browser.test.tsx` (4: groups under h2 ids and native disclosures without filters; the
  filters and live count above 10; whole dates, one tag per row and no per-row sources in EN and MS; the severity
  for screen readers and the build-time state), `notice-views.server.test.ts` (+3: grouping and order, the site
  disclaimer out, Past notices; the build-time state; no build time), `guide-views.server.test.ts` (6: 12 tiles
  under 4 headings from the site tree, EN and MS; D-18; Departing's merge, exclusions and 5 notes by airport;
  unique section, step and note ids incl. `meeting-point`; Security's "Applies to" once; "For your airport").
- `e2e/round15-content.spec.ts` + `e2e/guides.spec.ts`, both projects, 2 workers, final build: **211 passed**,
  3 skipped (project-only tests); with `e2e/corporate.spec.ts` on build 3: 236 passed. The C3 and C4 tests:
  notices grouped by place with real notices on the first screen (EN, MS), no counts card, filters or legend; the
  site disclaimer out and on About this prototype (EN, MS); block order, Past notices closed with the Aerotrain
  notice, the panel after the list with one Demo tag, one Sources, each notice once, no per-row toggles; a row
  opens to its text and one Official tag, the fare reads "Announced; applies from 1 January 2027"; **no date split
  at 390** (EN, MS, Past notices open) and no line starting with a separator; `#notices-kul` lands below the header;
  every notice and the panel in the server HTML; PG-T3 for the index (names, hrefs, equal heights, ≤ 116 px on
  phones in English, all 12 on the first desktop screen, EN and MS); at most 10 tiles start on the phone's first
  screen (BU-2 with the shell); Departing (back link, h1, no eyebrow or step count, steps 1 to 6 with one tag
  each, the merge, no photograph on phones and the credited still on desktop); its closed airport rows at natural
  height, "For your airport", Related, one Sources, block order; Security's "Applies to" once; `#meeting-point`
  with its three meeting links; D-18 on `/guides/baggage` (h1 and title, EN and MS); every guide in both languages
  with one h1, one Sources, no legend, no repeated id, and the concierge's section anchors present; BU-6b on every
  guide; text spacing and 125 % text on 4 more pages; and the replacements below.
- Other streams' specs, desktop, on build 3 (13 files, 431 tests, 33 min) and the notices/guides subset again on the
  final build (38 tests): results under Expected failures. `screens-round13.spec.ts:255` (axe light and dark) and
  `round14-type.spec.ts:374` on `/en/notices` and `/en/guides`, which failed on build 3, pass on the final build.
- `round15-completeness.spec.ts`, CM-T5 to CM-T8 (desktop): **CM-T8 passes** (every round-14 fact record, the
  simulated-flights notice included, is on some page); CM-T7's spec 2.10 anchors `#notices-kul`,
  `#demo-critical-alert` and `/guides/arriving#meeting-point` resolve; the remaining CM-T5/CM-T7 misses are other
  steps' (C5's `#labels` and gaps, B's `#between-the-terminals`, A's My needs and search index) except one
  (Requests 1).

### Expected failures in other streams' specs

| Test (owner) | Why it fails now | Replacement |
|---|---|---|
| `e2e/round14-alert.spec.ts:327` en and ms (A) | A-T11 reads the status card and the filter form, both gone (spec 3.17, HC-NO2, HC-NO4) | "A-T11: the demonstration alert is not a row of the list; the panel follows it" and C3 "block order" |
| `e2e/screens-round13.spec.ts:224` (B) | Reads the "Coming up" count of the status card | "the announced 2027 fare counts as coming up on its row" (`data-notice-state="announced"` on 22 November) |
| `e2e/round14-proportion.spec.ts:229`, `:259`, `:274` on `/guides` and `/guides/baggage` (A; 6 tests) | Grids `guides-hub`, `guides-next`, `guide-related`, `guide-airport-notes` are gone (cards replaced by tiles, links and closed rows) | "P-T1 for the guides" (equal tiles, notes at natural height), PG-T3 for the index and the text-spacing tests |
| `e2e/shell.spec.ts:247` for `/en/guides` (A) | Its link was the "Your own timeline" card (HC-G7) | "A-05: focus lands in the new page after a client-side navigation from a guide tile" |
| `e2e/round15-completeness.spec.ts:343` en and ms (S0) | The search index links `/notices#prototype-demo-data`, a notice no longer listed | Requests 1 (A's `src/lib/search/documents.ts:425`) |

Also failing on this branch and not caused by C3/C4 (seen in the same run): the round-14 strip tests that need the
demonstration on every page (`round14-alert.spec.ts` A-T1, A-T3, A-T4, A-T6, A-T9 on other pages, themes and print:
D-1's `home` default, SU-T2), `round14-type.spec.ts:165`, `:310`, `:337` and `screens-round13.spec.ts:150` (C1's
list), `round14-type.spec.ts:374` on `/en/kul` and `/en/pen`, `round14-motion.spec.ts:320` on `/en/kul/facilities`
and `:414` on `/en/help`, `round14-proportion` on the help and corporate pages (C1's list), `ask-round6.spec.ts:417`
and `platform.spec.ts:212` (the sitemap lists routes other steps build).

### Requests for integration

1. **A, search index**: `src/lib/search/documents.ts:425` links every notice as `/notices#{id}`; skip the site
   disclaimer (`SITE_NOTICE_IDS`, exported from `src/components/airport/notice-views.server.ts`) or link it to About
   this prototype. CM-T7 (search fragments) fails on it until then.
2. **S0, `Tile`**: the aria-label `Tile` sets when a label carries a soft hyphen fails axe's
   label-content-name-mismatch (seen on `/ms/help`; the home and hub tiles with "Pener­bangan", "Kemu­dahan" and
   "Peng­angkutan" will do the same in Malay). The computed name already leaves U+00AD out (Playwright's
   `toHaveAccessibleName` matches the word without it), so the aria-label can go. C passes `name={label}` meanwhile.
3. **Lead, long guides**: Arriving (10 steps, the longest official texts) is 4,787 / 5,271 px with A's footer
   against 4,500 / 4,850, and Immigration and customs in Malay 4,891 against 4,850, after every layout saving
   (number beside the title, tags closing the rows, tighter sections). Options: a per-guide budget (Arriving
   5,000 / 5,450), shortening the two longest step texts (Leaving the airport's transport step, Customs) with the
   detail left to their sources (content work, not layout), or closing step texts behind their titles (which the
   spec does not ask for). C has not chosen.
4. **B, meeting pages**: the Arriving guide's `#meeting-point` step links `/kul/meeting`, `/pen/meeting` and
   `/bki/meeting` (D-10, S0's `meetingLinks`); they answer 404 on this branch until B5 merges.
5. **A, footer on short pages** (C1's Requests 3): `/guides` at 1440 ends at about 717 px, so the footer's links join
   its first-screen choices; the page's own count is 12 tiles + 10 shell = 22 of 25.
6. **S0, budget script** (C1's Requests 1): closed notice rows and closed airport rows are counted as laid out
   unless the closed-`<details>` fix is applied.
7. **Integration, dead files** (no importer left on this branch): `src/components/guides/guide-index.tsx`,
   `guide-card.tsx`, `next-step-cards.tsx`, `reading-layout.tsx`, `src/components/airport/notices-status.tsx`; in
   `guide-views.server.ts` `guideGroups`, in `guide-meta.ts` `GUIDE_GROUPS`, `START_HERE_GUIDE`, `GUIDES_HUB_IMAGE`;
   dictionary keys `guidePages.hub.*` other than `steps` and `metaDescription`, `guidePages.guide.eyebrow`,
   `onThisPage`, `airportNotesLead`, `relatedTitle`, `sourcesLead`, `help*`, and `noticesPage.lead`,
   `noticesPage.statusTitle` (main dictionary, I's). `guide-steps.tsx` and `scope-chips.tsx` are still used by
   `/accessibility` (C5).

### Unfinished

- Arriving and Malay Immigration and customs over their heights (Requests 3, lead decision).
- CM-T7's search fragment `#prototype-demo-data` (Requests 1, A).
- Every projected figure is for the new shell: re-measure at I1.
- Malay strings in `guidePages.r15` and `helpPages.notices` are drafts for review.

## C5 + C6: About this prototype, accessibility, the statement, privacy, terms, credits; specs and budgets

14 December 2026 (Kuala Lumpur). Worktree `/home/user/r15-c` (branch `r15-c`, after C3 + C4's `8a97bb2`). Builds
`NEXT_DIST_DIR=.next-r15c3 npx next build` (nine builds, all exit 0; the route table keeps every page `○` with its `◐`
pattern row, and the new `/[lang]/accessibility/statement` is `○` for `/en` and `/ms`), served by `next start -p 3742`
(`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`), `MA_DEMO_ALERT` unset. The shell is still round 14's
on this branch, so heights are projected as before (H\* = page height − footer + 700 EN / 760 MS, the new footer's
budget; A3 measured 650 / 666 folded, so the real figures will be about 50 to 95 px lower).

### Files

| Area | File | What |
|---|---|---|
| About this prototype | `src/app/[lang]/about-this-prototype/page.tsx` | Rewritten (spec 3.29): h1 (site-tree label), one line, "On this page" (5 chips, not sticky); What this is (one card, two lists) with "Names and marks" and the moved question `is-this-official`; Real and demonstration data (the table; the critical-alert row says where the demonstration shows, by `DEMO_ALERT_MODE`); **What the labels mean `#labels`**, the one legend (the four tags with what each means); How facts were sourced (5 short points, the source counts in the lead) and **Source coverage at KLIA** (moved from the shops page); **What we have not checked `#gaps`**: one closed row per airport (`#gaps-kul` … `#gaps-szb`, opened by their fragment), KLIA with its accessibility gaps and "Who to ask until then" (moved from `/accessibility`) and "Ways to travel not checked at KLIA: car rental" (AP-TR6), then one paragraph for the other 33 airports; What production would need: Integrations (6), the coming-soon roadmap, Personal data in a production service (6), each closed; Known limitations (bullets); How this prototype was built: "Design system ›", the one link to it; one Sources and dates |
| | `src/components/corporate/prototype-model.server.ts` (new) + test | `gapAirports` (the same rule as S0's `gapsHref`; missing ways to travel from the transport options, private car left out where there are car parks), `airportsWithoutGapEntry`, `shopCoverage` (B's `directoryViews` and `coverage`) |
| Assistance and accessibility | `src/app/[lang]/accessibility/page.tsx` | Rewritten (spec 3.27): h1, one line, "On this page" (4 chips: Ask for assistance, Guides, Accessible facilities, Display settings); Ask for assistance (airline steps 1 to 3 and the airport step 4 as C4's step rows, "Contact Malaysia Airports ›", "Tell us your needs: My journey › My needs" to `/journey#my-needs`); Guides as two rows; Accessible facilities (step-free routes, assistance services, "Accessible toilets: ask at an information counter" with the official special assistance page, "Calm rooms (2) ›" to `/kul/facilities#kind-calm-room`, Penang and Kota Kinabalu); Display settings `#settings`; the two moved questions; "Accessibility statement ›" (`#statement`); one Sources and dates |
| | `src/components/guides/accessibility-data.server.ts` | Only what the hub shows (the Butterfly steps, Calm Rooms list and KLIA gaps fields went) |
| Statement | `src/app/[lang]/accessibility/statement/page.tsx` (new route) | Spec 3.28: "‹ Assistance and accessibility"; h1; "Last reviewed 6 December 2026, …"; the WCAG 2.2 AA aim; keyboard focus; moving headings; terminal plans; "How we test, and known limitations" and "Accessibility and performance targets" (moved from About), both closed (`#testing`, `#targets`); Report a problem (no published accessibility contact, the group's e-mail and phone, "Contact Malaysia Airports ›"); one Sources and dates |
| Privacy | `src/app/[lang]/privacy/page.tsx` | Spec 3.30: In short (4 bullets, `privacy-this-site`); Clear your data (the device list and button, the browser line, `privacy-clear-data`); What we measure (2 lines and the switch, `#measurement` kept); What the concierge sends (3 lines); "What is stored on this device (10 keys)" closed (`#stored-keys`); Malaysia Airports' own privacy notice ↗ with its Official tag (`privacy-malaysia-airports`); production intentions moved to About |
| | `src/components/corporate/device-data.tsx`, `measurement-switch.tsx` | The calm card (`.legal-device`); the device list's 12 px lines in 14 / 17 px ink |
| Terms | `src/app/[lang]/terms/page.tsx` | Spec 3.31: the text unchanged, numbered, without the card frame |
| Credits | `src/app/[lang]/credits/page.tsx` | Spec 3.32: h1 "Photo and video credits", one line; the name and logo and the map data open; then every group closed behind its heading and count (7 photograph groups by place, the leadership portraits, the clips, the airline and shop logos, how to reuse the photographs), each asset with its anchor `creditAnchor(id)` (photographs, clips, `credit-portrait-{slug}`, `credit-logo-{id}`); **Credits by page**: closed `#for-home` and `#for-airports` listing each credited asset with a link to its anchor; the leadership portraits' group is `#for-corporate-leadership`; the typeface line; fragments open their group (`OpenOnHash prefixes`) |
| | `src/app/[lang]/credits/credit-groups.server.ts` (new) + test | `homeMediaIds`, `airportsMediaIds` (the rules the home and `/airports` use, read from the shared manifests), `creditPageGroups` (pages with more than 2 credited assets), `portraitSlug` |
| Leadership | `src/app/[lang]/corporate/leadership/page.tsx` | One end-of-page line "Photo credits for this page ›" to `/credits#for-corporate-leadership` |
| Shared C part | `src/components/help/open-on-hash.tsx` | `prefixes`: a fragment inside a closed group opens every closed `<details>` around it, then scrolls it into view |
| Words | `src/lib/i18n/features/corporate.ts` | `corporatePages.legal15` (About, Privacy) EN and MS (Malay drafts) |
| | `src/lib/i18n/features/guides.ts` | `guidePages.accessibility.r15` EN and MS; the statement's focus sentence now says "the list at the top of the Assistance and accessibility page" |
| | `src/lib/i18n/features/credits.ts` | `creditsPages.r15` EN and MS |
| Styles | `src/app/styles/r15-c.css` | C5 section (documents, grouped closed rows `.legal-disclosures`, labels, steps, coverage, gaps, terms, accessibility rows, credits), forced-colours and contrast rules |
| Tests | `e2e/round15-content.spec.ts`, `e2e/guides.spec.ts`, `e2e/corporate.spec.ts` | See Tests run and the mapping |

### Decisions taken (spec "should" items and gaps)

1. **Five chips on About**: Real or simulated, The labels, How facts were sourced, Not checked yet, For production (HC-AP2
   asks for 5). "What this is" is right under them; Known limitations and How it was built are one scroll further.
2. **Labels are written out on About, not through `ProvenanceLegend`** (I2 deletes that component): the four tags with the
   main dictionary's `provenance.{kind}.description`; the heading is S0's `siteNav.shared.labelsMeaning`.
3. **The status chips of the data table carry `data-tag`**: they are the provenance statuses of each area, the same kind
   of label as a tag (one per row, BU-6b); without it they counted as 12 px small print.
4. **Gaps by airport are one card of closed rows** (one `<details>` per airport, the airport's name as its summary); the
   gap notes' sources are in the page's Sources and dates, not under each note (BU-6c). KLIA's accessibility note keeps
   "Who to ask until then" with the CARE live chat link (it was only on `/accessibility`).
5. **"Ways to travel not checked"** is computed for every listed airport from its transport options and the transport
   page's planner modes (B's `PLANNER_MODES`): KLIA lists car rental (Penang has a car-rental option, so not there).
6. **The coming-soon roadmap reads B's `comingSoonPages.points`** (the coming-soon page no longer shows them): one list per
   section in `SECTION_DISPLAY_ORDER`, the four promises each, inside the closed row.
7. **The statement's tests and targets are both closed rows**; the prose (aim, focus, motion, plans) and Report a problem
   are open. With the targets open the page was 4,516 px against 4,150.
8. **The accessibility hub keeps the airline and airport steps** (spec 3.27, HC-AC2 "steps kept") as C4's step rows with
   one tag each; the Butterfly Effect and the Calm Rooms list are the guide's and Facilities' (one row each here).
9. **"Calm rooms (2)" links B's Facilities row `#kind-calm-room`**, "Assistance services" `#kind-assistance` (the round-15
   facilities page's row ids, B4); on this branch the round-14 facilities page answers without the anchor.
10. **Credits groups the manifest's 12 photograph groups into 7 places** (KLIA with aircraft and the KLIA Ekspres; Kuala
    Lumpur with Peninsular Malaysia; food with travel), each manifest group keeping its heading inside: 16 closed rows put
    the page over 2,500 px. The name and logo and the map data stay open above them, stacked, so the closed rows start below
    the first desktop screen's 18 choices. The logo plate shows from 48rem (the header shows the logo on phones).
11. **Page groups** are computed for pages with more than 2 CC BY / BY-SA assets: the home (its clip, the photograph it
    fades into, and 5 featured airports' photographs: 7) and All 39 airports (5). Leadership's portraits are Malaysia
    Airports' own photographs, not Creative Commons, so their group on `/credits` doubles as Leadership's page group.
12. **The counts in group headings are drawn with a CSS dot** (`content: '· ' / ''`), so the heading reads "Penang 5
    photographs" to a screen reader.
13. **Small print**: the display settings' 12 px hints and the measurement switch's hint are 14 px ink inside `.a11y-settings`
    and `.legal-switch` (the shared controls are A's and S0's; see Requests 6); the device list's lines are 14 / 17 px ink.
14. **Reveal (spec 3.1)** on About's sourcing points and limitations (below the fold); nothing on a first screen is hidden.
15. **h1s are the site-tree labels** (P11): "Tentang prototaip ini" in Malay (the page title too), "Photo and video credits".
16. **The left bar of the privacy disclaimer went** (T-T7 forbids a left-edge bar); it is a tinted box.

### Measurements

`round15-budgets.mjs` (the scratch copy with C1's closed-`<details>` fix) on build 8 (Terms re-measured on build 9, after its clause numbers moved beside the titles), `--pages=/about-this-prototype,
/accessibility,/accessibility/statement,/privacy,/terms,/credits,/corporate/leadership --langs=en,ms --widths=390,1440
--airports=none` (28 measurements, `budgets-c5-final.json`; the Terms figures from build 9's page heights). Today = the audit's figure (S0.1 baseline, EN 390).

| Page | Today 390 EN | H\* 390 EN / MS | Budget EN / MS | Choices phone / desktop (projected, budget 15 / 18) | 1440/390 | 12 px / 14 px muted runs in main | Tags 1st screen |
|---|---|---|---|---|---|---|---|
| `/about-this-prototype` | 15,041 | **6,884 / 7,493** | 7,000 / 7,500 | 9 / 12 | 0.68 | 0 / 0 | 0 |
| `/accessibility` | 13,002 | **4,333 / 4,741** | 4,850 / 5,200 | 9 / 11 | 0.74 | 0 / 0 | 0 / 2 |
| `/accessibility/statement` | (new) | **3,721 / 4,206** | 4,150 / 4,450 | 9 / 11 | 0.61 | 0 / 0 | 0 |
| `/privacy` | 9,272 | **3,763 / 4,159** | 4,600 / 4,950 | 9 / 11 | 0.63 | 0 / 0 | 0 |
| `/terms` | 4,615 | **2,744 / 3,031** | 4,500 / 4,850 | 8 / 10 | 0.58 | 0 / 1 | 0 |
| `/credits` | 34,573 | **2,483 / 2,608** | 2,500 / 2,700 | 11 / 16 (MS 11 / 15) | 0.63 | 0 / 0 | 0 |
| `/corporate/leadership` | 12,428 | 3,878 / 3,939 | 4,150 / 4,450 | 14 / 18 | 0.56 | 0 / 0 | 0 |

Every page: groups 1 to 3 (≤ 4), at most one tag per row, 4 to 6 type sizes, no `<details>` open at 1440 that is closed at
390. Malay About is 7 px under its budget and English credits 17 px under: with A's footer (650 / 666) they are about 50 /
94 px lower.

Screenshots (390 × 844 and 1440 × 900, deviceScaleFactor 1, light, reduced motion), looked at: all six pages in English at
both widths, `/ms/accessibility`, `/ms/credits`, `/ms/about-this-prototype`, and full-page phone sheets of About, credits,
the statement, accessibility and privacy (`scratchpad/r15/build/c/c5shots/`, `c5full/`). No mockup exists for these pages;
they follow the help mockup's language (title and one line, white cards of rows on the page colour, closed rows, one
Sources and dates). Fixed after looking: the credits rows started flush under the map text at 1440 (a margin override), the
Terms numbers stood on their own line above each clause on phones (now beside the title), the measurement switch and device
list kept round 14's bordered boxes (now the calm card), the My needs link had a second chevron.

### Tests run

- `npx tsc --noEmit` (route types from `next typegen` into `.next-r15c3`): 0 errors. `npx eslint` on every new and changed
  file: 0. `npx vitest run`: 87 files, **1,210 / 1,210** (+2 files, +8 tests: `prototype-model.server.test.ts` (4: the gaps
  list agrees with `gapsHref` for all 39 airports, KLIA's two notes, car rental at KLIA and not Penang, EN and MS, every note
  tagged and dated; KLIA's source coverage), `credit-groups.server.test.ts` (4: the two page groups, every entry credited
  once; the home's clip, still and airport photographs; one photograph per international airport; unique anchors for every
  photograph, clip and portrait)).
- `e2e/round15-content.spec.ts` + `e2e/guides.spec.ts` + `e2e/corporate.spec.ts`, both projects, 2 workers, build 8:
  **308 passed, 3 skipped** (project-only tests), 1 failed then fixed; on build 9 (the Terms numbers) the 20 Terms and About
  tests of these specs and of `round14-type` / `round14-motion` passed again (an axe run while the limitations rose in; the test now
  waits for the reveal, then passed 18 / 18 with `--repeat-each 3`). The C5 tests (64 per run): About's block order, 5 chips
  that do not stick, the moved question in place; `#labels` is the one legend and no legend text is on any of C's 25 pages
  (BU-6c); `#gaps` closed at both widths, `#gaps-kul` opened by its fragment below the header with car rental and the
  accessibility gaps; the source counts and coverage (CM-T5); production's three closed rows, the roadmap's 8 sections in
  display order, the personal-data intentions; the one design-system link, none in the main of any other C page; the targets
  gone from About; Malay. Accessibility: 4 chips that move focus (EN, MS), the My needs line, the two guide rows, Calm rooms
  (2), the toilets row, the questions, and what is gone (tel: links, `#not-published`, `#needs-control`, the legend, the
  Butterfly heading; the h2s are exactly 5). The statement keeps every sentence round 6 and round 13 checked, in both
  languages, with axe; `#targets` opens; the page answers and is in the sitemap. Privacy's block order and moved questions;
  Terms without a frame. Credits: closed groups with counts, an anchor per asset (HO-T8's second half) and a fragment opening
  its group in view, the page groups' entries resolving, Leadership's link, the logos group (L-T2, L-T4 after opening), Malay.
  WCAG 1.4.12 text spacing and 125 % text on 5 C5 pages; **AX-T1: axe on C's 16 listed pages, light and dark, at 390 and
  1440: 0 violations** (4 tests, 64 page scans).
- Other streams' specs that read C5 pages, desktop, build 8: `access-round6`, `layout-round4`, `pages-round11`,
  `round14-logos`, `handoffs`, `polish-round5`, `round15-completeness`, `logo-round11` (125 tests: 104 passed, 17 failed, 4
  skipped) and the C5-page tests of `round14-type`, `round14-motion`, `motion-round11`, `screens-round13`, `ask-round6`,
  `shell` (38: 33 passed, 5 failed, of which `round14-motion.spec.ts:320` and `round14-type.spec.ts:140` on About were mine
  and are fixed: they pass on builds 8 and 9). The rest are listed below. `pages-round11.spec.ts:130` (About's table chips
  fit the phone) and `handoffs.spec.ts:139` (`/privacy#measurement` and its switch) pass unchanged.
- CM-T5: every C5 canary is found (About's labels, gaps, car rental, source coverage, production; the statement's targets;
  accessibility's Display settings, Calm rooms, My needs, statement row, moved question); the 3 missing are `/journey` (A)
  and `/kul/transit` (B).

#### Test mapping (C's own specs, old → new)

| Old (file:line before this step) | New |
|---|---|
| `guides.spec.ts:166` accessibility hub: Butterfly Effect heading, statement heading | `guides.spec.ts:168` the guides rows, Display settings, the statement row, no Butterfly heading |
| `guides.spec.ts:205` D-04/D-11: no map link, "Not published yet" h2 and its paragraph on `/accessibility` | `guides.spec.ts:212` no map link, the toilets row says who to ask; the paragraph and CARE line on About `#gaps-kul` (opened) |
| `guides.spec.ts:232` D-05 `#gaps-kul` | `guides.spec.ts:247` the same, and the row opens on its fragment |
| `corporate.spec.ts:291` About: the integrations table | `corporate.spec.ts:292` the integrations open from their closed row |
| `corporate.spec.ts:308` Privacy: the keys list or table | `corporate.spec.ts:313` the keys open from "What is stored on this device (10 keys)" |

### Expected failures in other streams' specs

| Test (owner) | Why it fails now | Replacement |
|---|---|---|
| `access-round6.spec.ts:144` ×3 (B): chips "Accessibility statement", "Penyata kebolehcapaian", "Not published yet" | The statement has its own page (3.28) and `#not-published` went (3.27, HC-AC5); the chips are the 4 sections | `round15-content.spec.ts:938` (4 chips move focus, EN and MS) and `:990` |
| `access-round6.spec.ts:152` (B): the statement's words in `#statement` on `/accessibility` | Moved to `/accessibility/statement` | `round15-content.spec.ts:990` (the same sentences, both languages) |
| `layout-round4.spec.ts:235` (B): `/accessibility#statement` text, contact, axe | Same | `round15-content.spec.ts:990` |
| `round14-logos.spec.ts:128` ×2 (A, L-T2) | The logos are a closed group; its h3s and items are hidden until opened, and the h2 carries the count | `round15-content.spec.ts:1121` (opens the group: both h3s, 51 lines, the typeface line) |
| `round14-logos.spec.ts:190` (A, L-T4) | A closed group's marks are not requested until it opens | `round15-content.spec.ts:1121` (every image loads once opened) |
| `ask-round6.spec.ts:159` ×3 (A): "accessible toilet" → `/accessibility#not-published` focuses the anchor | The anchor went (3.27); A5 re-pointed the search link to `/about-this-prototype#gaps-kul` on A's branch | A8 to point the test at the new URL; C's `#gaps-kul` test (`round15-content.spec.ts`, "#gaps: one closed row per airport") |
| `round15-completeness.spec.ts:343` en and ms (S0, CM-T7): `/accessibility#not-published` in the search index | Same (A5 on A's branch); `#prototype-demo-data` is C3's Requests 1 | From I1 |

Also failing on this branch and not caused by C5: CM-T5's `/journey` (A) and `/kul/transit` (B) canaries, CM-T6
"`/en/corporate`: not in `/en/search/index.json`" (Requests 3), CM-T7 `/en/kul/transport#between-the-terminals` (B),
CM-T2 (expected from I1: the phone Menu's "About this site" reaches Terms, and the news articles need the new shell).

### Requests for integration

1. **I1, credits page groups**: `src/app/[lang]/credits/credit-groups.server.ts` repeats two pages' rules (the home's
   `homeMediaIds()` from A's `src/components/home/home-sections.tsx`, and `/airports`' `photoIds`, B5). Replace them with
   imports (B to export its rule), then add HO-T8's first half: every rendered CC BY / BY-SA `<img>` / `<video>` of `/en` and
   `/en/airports` is named in `#for-home` / `#for-airports`.
2. **A and B, exports C reads**: About this prototype reads B's `PLANNER_MODES` (`transport-logic.ts`), `officialSite`
   (`transport-data.server.ts`), `directoryViews` and `coverage` (commerce), `SECTION_POINTS` and `SECTION_COPY_KEY`
   (`coming-soon-model.ts`) and the `comingSoonPages.points.*` keys; `/accessibility` mounts A's `PreferencesControls`.
   Keep them (I2: these keys are not dead).
3. **A, search index**: the Company overview `/corporate` is not in `/search/index.json` (CM-T6; `documents.ts` lists
   `CORPORATE_SECTIONS`, which has no overview row).
4. **B, facilities anchors**: `/accessibility` links `/kul/facilities#kind-calm-room` and `#kind-assistance`; keep the ids and
   open the row on its fragment.
5. **A, the footer**: the Design system link leaves it (D-15; About's "How this prototype was built" is the one link). On
   this branch the round-14 footer still shows it; C's test checks `main` only.
6. **S0 / A, small print in shared controls**: `PreferencesControls`, `SegmentedControl` hints and `Switch` hints are 12 px
   (`type-caption`); C lifts them to 14 px ink inside `.a11y-settings` and `.legal-switch` (r15-c.css). A 14 px hint in the
   components themselves would let the panel and the phone Menu meet BU-6a too (then delete C's two overrides).
7. **A, preferences**: `usePreferences` replaces a partial `ma:preferences:v1` record with the defaults when the display
   settings mount (seen with `{ textSize: 125 }` on `/accessibility`); the app writes whole records, so tests write whole
   records.
8. **Integration, dead files** (no importer on this branch): `src/components/help/moved-questions.tsx`,
   `contact-list.tsx`; `src/components/corporate/corporate-header.tsx`, `corporate-nav.tsx`, `tabs-scroller.tsx`,
   `page-section.tsx`; `src/components/guides/guide-steps.tsx`, `scope-chips.tsx` (C1's and C3's lists still apply).
9. **Integration, unused dictionary keys** (C's feature dictionaries): `corporatePages.prototype.title`, `.lead`, `.jump.*`,
   `.sourcing.steps.*`, `.sourcing.countLabel`, `.corporateCountLabel`, `.legendTitle`, `.gaps.title`, `.gaps.lead`,
   `.integrations.lead`, `.targets.title`, `.targets.lead`, `.targets.statementAction`, `.data.rows.criticalAlert.label`;
   `corporatePages.privacy.title`, `.jump.*`, `.summary.title`, `.stored.title`, `.concierge.lead`, `.concierge.items.*`,
   `.concierge.notificationsTitle`, `.notificationsBody`, `.measurement.lead`, `.measurement.items.*`, `.production.title`;
   `guidePages.accessibility.lead`, `.nav.butterfly`, `.nav.settings`, `.nav.statement`, `.assistance.contactsTitle`,
   `.guideAction`, `.olderAction`, `.needsLead`, `.gaps.title`, `.gaps.lead`, `.butterfly.*`, `.facilities.lead`,
   `.stepFreeTitle/Body/Action`, `.assistanceTitle/Body/Action`, `.toiletsBody`, `.toiletsAction`, `.toiletsBodyUnpublished`,
   `.settings.title`, `.statement.title`; `creditsPages.title`, `.lead`, `.notOfficial`, `.logos.typefaceHeading`.
   CSS C no longer uses: none of `r15-c.css` (the round-14 utility classes these pages used are Tailwind's).

### Unfinished

- The heights are projected for the new shell; re-measure at I1 (A's footer is 50 to 95 px shorter than the budget).
- Requests 1 (the page groups' two rules) and the other streams' tests above, for I1 and A8 / B6.
- The Malay strings in `corporatePages.legal15`, `guidePages.accessibility.r15` and `creditsPages.r15` are drafts for review.
