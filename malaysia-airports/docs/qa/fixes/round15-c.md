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
| | `e2e/corporate.spec.ts`, `e2e/guides.spec.ts` | The corporate and help journeys rewritten for the new pages (same intent: h1s, navigation, axe, biographies by keyboard, Malay, 360 px) |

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
