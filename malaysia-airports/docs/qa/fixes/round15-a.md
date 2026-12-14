# Round 15, stream A fix log (shell, home, search, concierge, journey, offline, 404s)

Spec: `docs/design/round15-spec.md` (binding; its section 10 wins over older text). Stream A owns the files spec 7.2 lists
under A, and every path not listed under S0, B or C. Owner decisions D-1 to D-18: every default accepted (spec 9.2). The
four accepted mockup deviations win over the spec (Help tiles 106 px on phones; the Help menu's large column titled "Get
help"; the phone Transport answer card; the phone Transport controls). The S0 log (`round15-s0.md`) holds the shared
contracts this stream builds on; nothing from it was left for stream A to finish before A1.

Each A step appends its own section below.

## A1 + A2: header menus and the phone Menu sheet

13 December 2026. Spec steps A1 and A2 (sections 2.1, 2.2, 2.6, 3.1; mockups `menu-desktop*.png`, `menu-phone*.png`
and the header of `home-*.png`). Builds `NEXT_DIST_DIR=.next-r15a1 next build` (rebuilt after each round of fixes; the
last one is the one measured), served by `next start -p 3720` (`METRICS_STORE=memory
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`), `MA_DEMO_ALERT` unset (`home`). A baseline build of HEAD `a5472a6`
(`.next-r15a0`) was made first for the first-load JavaScript comparison, then deleted.

### Files

| File | What |
|---|---|
| `src/components/shell/site-header.tsx` | Rewritten. The concept banner (`data-concept-banner`, exactly 32 px, no rule under it; the short text below 48rem, the full text from 48rem) with BM / EN at its right end; the header (`data-site-header`, `--header-h`: 56 / 60 px, a 1 px rule as the header's own border, solid white in the light theme, no shadow) with the logo, the four menus, the airport button, Search, My journey and, between 48rem and the menus' width, the Menu button. Assistance, the corporate site, Display settings and the concierge icon are gone from it |
| `src/components/shell/header-menus.tsx` | New. The four disclosure menus (spec 2.2), one small client component: buttons, panels, backdrop, open and close, hover intent, the airport swap |
| `src/components/shell/header-breakpoints.ts` | New. `MENUS_AT` / `MENU_BUTTON_AT`: the language-specific container-query widths (60rem English, 70rem Malay), in a plain module so the Server Component header and the client menus read the same classes |
| `src/components/shell/menu-sheet.tsx` | New. The Menu sheet (spec 2.6): a native modal `<dialog>`, level 1 and the six level-2 views |
| `src/components/shell/global-overlays.tsx` | The old menu panel left `GlobalOverlays`; `MenuSheetSlot` lazily mounts the new sheet (idle, or at once when opened) |
| `src/components/shell/panels.tsx` | `MenuPanel` deleted (the display settings panel stays) |
| `src/components/shell/primary-nav.tsx` | Deleted (no importer left; it was the round-14 header row and phone list) |
| `src/components/shell/header-tools.tsx` | `ConciergeLauncher` and `DisplaySettingsButton` deleted; `MenuButton` documented as the narrow-desktop opener |
| `src/components/shell/language-switch.tsx` | Variants `banner` (EN pill + BM on desktop, only the other language on phones) and `other` (the sheet's language row) |
| `src/components/shell/airport-switcher.tsx` | Header pill as in the mockup (40 px, a 1.5 px gold edge while unset, chevron down to 22.5rem); the Malay label is always whole (round 11 hid its last word beside the old, longer nav row). States and names are A4's |
| `src/components/shell/overlay-store.ts` | `currentOverlay()` getter (the sheet's close handler returns focus only when no other overlay took over) |
| `src/components/search/command-palette.tsx` | The empty state's first row "Ask the concierge" now opens the concierge panel (spec 2.1, 2.8: the concierge left the header and is "the first row of Search"). The rest of the palette (6 quick links, the "Open the search page" row) stays for A5 |
| `src/app/[lang]/layout.tsx` | `NavDataProvider value={navData()}` around the shell; `MenuSheetSlot` before `MobileBar` |
| `src/app/styles/r15-a.css` | Stream A layer: the panels' column offset, backdrop, the swap flag, forced-colours and more-contrast edges, the sheet's `::backdrop`, phone scroll lock |
| `src/components/shell/header-menus.test.tsx` | New unit test (20 tests): server HTML of the menus and the sheet against the site tree, both languages |
| `e2e/round15-shell.spec.ts` | New e2e spec (29 tests): NV-T1 to NV-T5, NV-T10, AX-T1 (shell states), AX-T3 to AX-T5, CLS-T2, LG-T2, LG-T3, BU-4 header sizes, the banner, the scroll-away wiring |
| `e2e/shell.spec.ts`, `concierge.spec.ts`, `speed-round5.spec.ts`, `smoke.spec.ts`, `round14-type.spec.ts`, `round14-alert.spec.ts`, `round14-motion.spec.ts`, `ask-round6.spec.ts` | Owned specs that asserted the old header, updated (mapping below) |

### How it works

**Header menus.** `HeaderMenus` renders from `siteMenuModels({ t, nav, selection, officialSiteUrl })`. During the
prerender and hydration the selection is `null`, so the server HTML carries the network links; after hydration the same
component re-renders with the remembered airport (items swap in place, panels keep their shape, CLS 0 from the menus).
Each `<button aria-expanded aria-controls>` is followed in the DOM by its panel, a `<nav aria-label="{menu}">` with the
`hidden` attribute, `data-site-menu="{id}"`, `data-site-menu-panel` and `data-overlay="menu"` (S0's enter and exit
rule, none under either reduced-motion source). Panels and the dimmed backdrop hang absolutely from the sticky header,
so they overlay the page and move nothing. Column titles are `<p id>` labelling their `<ul>` (no headings before the
page's h1); the first column is `type-display-sm`, the others `type-body-sm` rows of 32 px (44 px on touch). The two
index items ("All 39 airports", "All travel guides") are quiet links with a chevron, as in the mockup.

Opening: click, Enter or Space; a mouse resting 150 ms on a button; a hover-opened panel stays while the pointer is on
its button or panel and closes 300 ms after it leaves; a click pins it. Escape, a click outside (the backdrop included)
and Tab past the last item close it and return focus to its button; moving between buttons swaps the panels in one
frame without a transition (`data-swapping`). A panel also closes on navigation and when the header scrolls away
(`data-scroll-chrome="hidden"` on airport and corporate pages). Display settings is a plain link to
`/accessibility#settings` that opens the display panel in place on a plain click.

**Menu sheet.** A native `<dialog>` opened with `showModal()` (the page behind is truly inert, it sits in the top layer
over the bottom bar, Escape closes it), with `role="dialog"` spelled out for tools that query `[role=dialog]`. Level 1:
the logo (a picture, not a link), close, the airport row, the four groups (28 px title, 14 px preview), More from
Malaysia Airports, About this site and the other language: 9 controls. Each group button has `data-menu-level` and
`aria-controls` pointing at its level, which is in the DOM (hidden) while the sheet is open, so CM-T2's crawl counts its
links one tap deeper. A level is one 52 px header row ("‹ Menu" named "Menu", the title, a link where the group has an
index page, close) over 48 px single-column rows in blocks by the header menu's columns (the mockup's 20 px gaps); At
the airport carries the section icons as in the mockup. Focus moves to the level's heading as it opens and back to its
row on "‹ Menu"; Tab cycles inside the visible level; closing returns focus to whatever opened the sheet (unless the
chooser or the display panel took over). Levels slide in on x (`data-overlay="level"`). The sheet is mounted in its own
slot before the bottom bar, so its "Menu" button precedes the bar's "Menu" in the DOM (BU-T8 clicks the first one).

**ScrollChrome wiring.** S0's states need the banner's `data-concept-banner` (where the header's natural position
ends) and `data-site-header`; both are on the new markup, and the menus close when the header slides away. Until B1
and C2 render their local navs and `<PageType>`, the e2e test claims the type on `<html data-page>` as `PageType` does:
600 px down the header is out of view, 100 px up it is back at the top, the open menu closes with it; any other page
keeps the header at top 0.

### Decisions taken (spec "should" items and gaps)

1. **The panels are server-rendered by one client component**, not a Server Component plus a controller: the airport
   swap needs the site tree's resolvers on the client anyway (section links, column titles, the overview row, the
   Meeting row), and React then owns every node it changes. The panels are in the static HTML, hidden; the cost is
   +4.9 KB gzip of first-load JavaScript on every route (below), within SU-T4's +6 KB.
2. **Breakpoints are container queries in rem on the header** (`@container` on `[data-site-header]`): 60rem English,
   70rem Malay, as spec 2.1 measured. They follow the site's text-size setting, so at 125 % the header shows the Menu
   button at 960 / 1,120 px instead of overflowing (LG-T2 checks both).
3. **Tab past the last item returns focus to the button**, as NV-T1 reads; the next Tab moves on to the next menu (no
   trap). Shift+Tab from the first item simply reaches the button, the panel staying open.
4. **The current page's category keeps the round-14 current mark** (a 2 px ink rule, `aria-current="true"` on its
   button, from `menuForPath`) while no menu is open; known after hydration only, drawn as a pseudo-element (no shift).
   Round 14's must-keep "current states use the 2 px ink underline" (spec 6) needs a current item in the header.
5. **Hover moving to another button while a menu is open swaps at once and counts as hover-opened**, so a click that
   follows pins the menu instead of closing it.
6. **The phone sheet's logo is not a link** (level 1 has exactly the 9 controls of spec 2.6; home is the bar's Home).
7. **The airport row in the sheet has no `aria-expanded`**: the sheet closes as the chooser opens, so the row never
   shows an open state (and BU-T8's `button[aria-expanded="false"]` walk does not open the chooser).
8. **With an airport chosen the sheet's airport row shows the airport and opens the chooser**, as the header button
   does today. "KLIA · Sections" opening B's `SectionsSheet` is A4's, after B1 merges.
9. **Level-2 title links are in primary ink**, so the Travel guides and Help titles read as the links they are.
10. **Light theme: a solid white header and the logo's tab without its rounded foot** (the mockup's header); the tab
    stays white, so the logo is still on white (round 11, `logo-round11`). The dark theme keeps the tab and its foot.
11. **The concierge panel's opener** is the search palette's first row, now opening the panel (it was a link to
    `/concierge`); without it the panel would have been reachable only from a no-results search after the header icon
    went.
12. **Menus close when the header scrolls away**; a menu left open would ride up with it.
13. No new strings: every label, preview line and accessible name comes from S0's `siteNav` keys, so `shellPages`
    stays empty for now.

### Measurements

- **Chrome on the first screen (BU-5)**, `round15-budgets.mjs --pages=/,/help,/notices,/kul,/corporate --langs=en,ms
  --widths=390,1440 --airports=none`: home 191 / 136 px (budget 191 / 136; S0 measured 192 / 137), notices 191 / 136,
  help 147 / 92 (budget 147 / 92; S0 148 / 93: the banner's 33rd pixel is gone). Sticky after 600 px: 115 / 60 on
  home, help and notices (budget). KLIA and corporate pages: 147 / 92 and sticky 172 / 109 and 115 / 60 until B1's and
  C2's local navs exist (their budgets assume them). The other failures in that run (heights, small print, tags,
  groups) belong to the pages' own steps (A6, B3, C1, C2); the first screen of the round-14 home counts 20 / 24
  choices (budget 20 / 24).
- **Header**: banner 32 px at both widths; header 56 / 60 px; at 1440 the header has the logo, 4 menu buttons and 3
  tools (BU-4), at 390 the logo and the airport button. BU-T8's header test passes in both languages.
- **Menu sheet heights** (390 x 664, the tightest): level 1's last control ends at 598 px in English and 618 px in
  Malay, nothing scrolls; the longest level 2, Help (12 rows and one 20 px gap), ends its last row at 653 px in both
  languages. Every level 2 is a 52 px header row and rows of at least 48 px in one column.
- **First-load JavaScript** (`scripts/qa/first-load-js.mjs`, gzip): +4.9 KB on every route, the same chunk (home 206.2
  -> 211.1 KB, KLIA hub 206.9 -> 211.8, help 174.9 -> 179.8, journey 230.5 -> 235.4). The Menu sheet is not in the first
  load (its own lazy chunk); the old header row, concierge launcher and display-settings button left it.
- **Layout shift**: opening and closing each menu shifts nothing (CLS-T2, 0 entries); with KLIA or Penang chosen the
  menus and panels have no shift source (NV-T3); the page's whole CLS stays under 0.01, its only entry (0.0003) being
  the airport button's label getting shorter as the remembered airport loads (A4's control).

### Tests run

- `npx tsc --noEmit` 0 errors (with `.next-r15a1/types` added to `include` for the run, then `tsconfig.json`
  restored: the working copy's default `.next` folder, which held route types earlier, was gone during this step);
  `npx eslint` 0 problems; `npx vitest run` 84 files, 1,209 passed (S0 ended at 83 / 1,189: +1 file, +20 tests).
- `e2e/round15-shell.spec.ts`: 29 passed (desktop project; it opens its own 390 and 1440 contexts).
- Owned specs, both projects, port 3720: `shell`, `smoke`, `concierge`, `speed-round5`, `round14-type`,
  `logo-round11`, `handoffs`: 256 passed, 4 failed in the first run, all four fixed and re-run green (`logo-round11`
  x3: the logo's ground, decision 10; `round14-type:339`: `/corporate/contact`, S0's listed failure). `platform`,
  `round14-motion`, `round14-proportion`, `round14-logos`, `motion-round11`, `polish-round10`, `verify-round7`,
  `ask-round4`, `ask-round6`, `ask-round13`, `round15-foundation`: desktop complete (the run's time limit stopped the
  phone half, which was then run on its own: 173 passed, 1 failed); failures: `ask-round6:368` (fixed: a page-wide
  text match found the hidden "Security" guide link in the Travel guides menu), `round14-motion:320` on
  `/en/kul/facilities` (fixed, mapping below), and `ask-round6:417` and `platform:212` (both projects), which fail on
  the sitemap's not-yet-built routes (`/transit`, `/accessibility/statement`, the meeting pages): S0's expected failure,
  passing from I1.
- `round14-alert.spec.ts`: 60 failed, all on S0's list (the demonstration on home and notices only; A8 rewrites them);
  one more caused by this step (`:199`, the banner's language link in the focus order) was rewritten and passes.
- `round15-budgets.spec.ts`, BU-T8 (S0's file): the header test passes (en, ms); the phone Menu tests pass every check
  but one, Help's level 2 counting 13 links (its 12 rows and the title link to `/help`, spec 2.6), see the request
  below; the Sections panel tests wait for B1.
- Screenshots looked at (deviceScaleFactor 1) beside the mockup PNGs: each menu open at 1440 in English and Malay,
  nothing chosen and KLIA chosen; the 1,000 px Menu-button header in both languages; the phone home header, level 1 and
  all six level 2s at 390 x 844, level 1 and Help at 390 x 664, both languages, nothing chosen and KLIA chosen; the
  dark theme (a menu and level 1). In `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/build/a/shots-final/`.
  Panel geometry (At the airport, 1440, measured in the page) against `menu-desktop-desktop.png`: the panel from
  y = 136 px, columns at x = 145, 380 and 563 px, column titles from y = 172, the panel's foot at 533 px (mockup: 136;
  145, 380, 563; 172; 530).

### Test mapping (old assertion -> new assertion)

| Old | Why | New |
|---|---|---|
| `e2e/shell.spec.ts` A-15 (Assistance in the utility strip and the phone menu's "Assistance") | Assistance left the strip (spec 4.1 SH-S3) | `e2e/shell.spec.ts` A-15: the Help menu's and the sheet's Help level's "Assistance and accessibility" -> `/accessibility`, and no Assistance link in the banner; `round15-shell` banner test |
| `e2e/concierge.spec.ts` `openPanel` (header launcher, or the phone menu's button) | The concierge left the header | `openPanel` through the search palette's first row; `round15-shell` checks no concierge button in the header |
| `e2e/speed-round5.spec.ts` "the concierge panel loads its copy when opened" (header launcher) | same | the same assertions, opened from the palette's first row |
| `e2e/round14-type.spec.ts:173, :184` (`[data-site-header] nav a[aria-current]`) | The header's items are menu buttons | `[data-site-header] nav [aria-current]`: the current category's button keeps the 2 px ink rule (decision 4) |
| `e2e/round14-type.spec.ts:341` (`/corporate/contact` in the corporate tabs list) | D-16 redirect (S0's listed failure) | `/corporate/careers`; the redirect itself in `round15-redirects.spec.ts` |
| `e2e/round14-alert.spec.ts:199` A-T5 (phone: logo straight after the banner) | BM / EN joined the banner row (spec 2.1, AX-T3) | the same test: phone `skip, Details, banner, BM, logo`; desktop `EN, BM` between banner and logo; `round15-shell` AX-T3 |
| `e2e/round14-motion.spec.ts:320` M-T2 probe (any opacity below 1 in the first window) | A filter chip's count at a static 75 % (B's facilities page) entered the first window | the probe counts a reveal's or an inline fade at any value and a static class below 0.5 |
| `e2e/ask-round6.spec.ts:370` (`page.getByText(/Immigration|Security/).first()`) | The hidden Travel guides menu names a "Security" guide | the same match within `main` |
| `e2e/smoke.spec.ts:193` (comment) | | "the concept banner's switch" |

### Expected failures in other streams' specs

| Test | Why | Passes |
|---|---|---|
| `e2e/round15-budgets.spec.ts:236` (BU-T8 phone Menu, "level 2 #4: at most 12 rows", 4 tests) | it counts every visible `a[href]` as a row; Help's level 2 is 12 rows plus its title link to `/help` (spec 2.6) | when the count excludes the 52 px header row (request below) |
| `e2e/round15-budgets.spec.ts:245` (Sections panel) | B1 | from I1 |
| `ask-round6:417`, `platform:212` | the sitemap lists routes B5 and C5 build (S0's expected) | from I1 |

No B or C spec was run here. By reading: B's `round14-board:574` and `round14-directory` read `[data-site-header]`'s box
(still 56 / 60 px, border included); no B or C spec uses a page-wide text match on a menu label (searched).

### Requests for integration

- **BU-T8's phone Menu row count** (`e2e/round15-budgets.spec.ts`, `countControls`): count a level's rows as its
  `ul > li` (or skip links in the first 52 px row). The Help level has 12 rows and a title link, as spec 2.6 specifies.
- **I2**: `PRIMARY_NAV`, `primaryNavHref`, `isPrimaryNavActive`, `primaryNavSection` (S0's `sections.ts`) have no app
  importer left, only S0's `sections.test.ts` and `section-agreement.test.ts`. Dictionary keys with no reader left:
  `shell.menu.title`, `shell.menu.explore`, `shell.menu.more`, `shellExtras.nav.callLabel`, `shell.corporateSite`,
  `nav.mainLabel`, `shellExtras.comingSoon.tileHint` (grep before deleting).
- **A4** (this stream, next): the header button's three states and names (spec 2.3, AX-T10) and the sheet's airport row
  ("KLIA · Sections" -> `SectionsSheet`) once B1 merges.
- **A5** (this stream): the palette's remaining empty state (6 quick links) and the "Open the search page" row.

### Unfinished

Nothing in A1 or A2. Not done here on purpose: the header button states (A4), the footer (A3), the home (A6).

## A3 + A4 + A5: footer directory, chooser and airport button, search palette and concierge panel

13 December 2026. Spec steps A3, A4 and A5 (sections 2.3, 2.7, 2.8, 2.10, 3.1; the footer of the mockups'
`kul.html`, rendered at 1440 and in `kul-phone-full.png`, and the quiet "Change" of `transport-*.png`).
Builds `NEXT_DIST_DIR=.next-r15a2 next build` (rebuilt after each round of fixes; the last one is the one
measured), served by `next start -p 3721` (`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`),
`MA_DEMO_ALERT` unset (`home`). Nothing was left unfinished by A1 / A2.

### Files

| File | What |
|---|---|
| `src/components/shell/site-footer.tsx` | Rewritten (spec 2.7): the breadcrumb (desktop), the directory, then the group contact line, English / Bahasa Malaysia and Back to top (14 px ink), then the concept line and the trademark credits as one 12 px `data-legal` paragraph. Gone: logo and tagline, the "What this prototype is" card, the second About and `/accessibility` links, the 12 px contacts note, Design system (D-15) |
| `src/components/shell/footer-directory.tsx` | New, server-rendered: the two renderings of `footerModel` (six open columns from 48rem, six closed `<details>` below; `data-footer-directory="columns" / "folded"`, both named "Footer directory", CSS shows one) |
| `src/components/shell/footer-links.tsx` | New, the footer's only client parts: `FooterSectionLink` and `FooterMeetingRow` (swap to the remembered airport after hydration under the network rule), `DisplaySettingsLink` (opens the panel in place), `FooterBreadcrumb` (reads the path) |
| `src/components/shell/footer-trail.ts` | New: `footerTrail(path, t)`, the breadcrumb from the path and the site tree |
| `src/components/shell/credits-slot.tsx` | New: `CreditsSlot`, the end-of-page slot for S0's `PageCredits` (nothing at all when no asset needs a credit) |
| `src/components/shell/airport-switcher.tsx` | The header button's three states (spec 2.3, AX-T10); `isAirportPath`; the unused `labelClassName` prop removed |
| `src/components/shell/airport-switcher-dialog.tsx` | The chooser (spec 2.3, D-7, D-9) |
| `src/components/shell/language-switch.tsx` | `plain` variant as the mockup's footer (both names in ink, the current one underlined, 24 px targets) |
| `src/components/shell/menu-sheet.tsx` | `TODO(I1)` seam on the airport row |
| `src/components/shell/route-airport-chip.tsx` | Comment only: round 14's chip style, to delete once B1 removes the band |
| `src/components/shell/site-header.tsx` | The button without `labelClassName` |
| `src/app/styles/r15-a.css` | A3: footer columns, folded chevron, forced colours; A4: the button's pre-hydration "Change" on airport page types |
| `src/components/search/command-palette.tsx`, `question.ts` (new) | The palette (spec 2.8, NV-T8) |
| `src/components/concierge/concierge-chat.tsx`, `concierge-panel.tsx` | The panel (spec 2.8): 4 questions, one privacy line, "Open full page" in words |
| `src/lib/search/documents.ts` | `faqHref`; the gap link to `/about-this-prototype#gaps-kul`; the company overview indexed; redirected paths dropped |
| `src/lib/concierge/knowledge.server.ts`, `engine.ts` | `faqHref`; guide links to `#section-{id}` (`guideSectionHref`); the two gap links to `/about-this-prototype#gaps-kul` |
| `src/lib/i18n/features/shell.ts`, `concierge.ts` | New strings, English and Malay (draft): `shellPages.search.{placeholder, openPage, askConcierge}`, `conciergePage.panelPrivacy` |
| Unit tests | New: `footer-trail.test.ts` (5), `site-footer.test.tsx` (8), `credits-slot.test.tsx` (2), `search/question.test.ts` (2), `lib/search/links-round15.test.ts` (10). Changed: `search.test.ts:255`, `engine.test.ts:626` (the re-pointed gap link) |
| e2e | `round15-shell.spec.ts`: a new block of 17 tests (NV-T6, NV-T7, NV-T8, AX-T10, CLS-T2 for the chooser, the breadcrumb, the panel); owned specs updated (mapping below) |

### How it works

**Footer.** `SiteFooter` (server) builds `footerModel({ t, nav: navData(), officialSiteUrl })`, so the
server HTML always carries the network links, and renders `FooterDirectory` twice over the same columns.
Only the section links (`FooterSectionLink`: `sectionLinkHref` once the remembered airport is read) and the
Meeting row (`FooterMeetingRow`: `resolveItems(['meeting'])`, "Meeting someone at: KLIA · Penang · Kota
Kinabalu", or "Meeting someone at KLIA" with KLIA, Penang or Kota Kinabalu chosen; each airport keeps its
"·" on its own line) are client components; every other entry is a server-rendered `LocaleLink`. The
folded rendering is plain `<details>` (keyboard and screen readers get native disclosure; closed content
stays searchable by find-in-page); the summary is 52 px, 17 px semibold, a chevron that turns when open; open
rows are 44 px. The desktop columns are a weighted grid (`0.85fr 1fr 1fr 1.25fr 1fr 1fr`, 24 px gap): Help,
the longest column (14 rows), is wide enough not to wrap in either language (its widest rows measured 201 px
in English, 186 px in Malay, column 210 px), so the footer fits 680 px. Below 64rem the columns are 3 x 2.

**Breadcrumb.** `footerTrail` walks the path's prefixes: an airport slug is its short name, an airport's
second segment its section's one label or "Meeting someone", a national picker its section's label, any
other prefix the site-tree node with that path. The walk stops at the first prefix the tree does not name
(a flight, an outlet, a news article: "Home › KLIA › Flights" ends with the parent, as a link); the page
itself is the last step, `aria-current="page"`, when named; nothing on the home page or an unknown path.
`FooterBreadcrumb` reads `usePathname` inside `<Suspense fallback={null}>` (next16-notes 2: only the leaf),
so listed routes have it in their static HTML; desktop only (`max-md:hidden`).

**Airport button.** `state = onAirportPage ? 'change' : choice ? 'sections' : 'choose'` (`useUrlPathname`,
known after hydration). "Change" is the mockups' `.apt.quiet` (36 px, white, 1 px line, ink-2, pin in
ink-3, no chevron), named "Change airport", opening the chooser. "KLIA" (or "KLIA · T1") is named "KLIA:
sections and change airport" and, until B1's `SectionsSheet` exists, opens the chooser (`TODO(I1)` in
`airport-switcher.tsx` and in `menu-sheet.tsx`'s airport row). "Choose airport" keeps its gold edge once the
stored choice has been read. All three labels are always in the button and CSS shows the state's one, so on
an airport page the first paint can already be "Change": `r15-a.css` does it from the airport page type
marker before any claim on `<html>` (it takes effect once B1 renders `<PageType type="airport">`).

**Chooser.** Title "Choose an airport" on airport pages, "Go to an airport" elsewhere, one line "We remember
your airport on this device." under it; the search ("Airport, city or code"); Main airports (6 rows, KLIA as
one choice "KLIA · Terminals 1 and 2": the registry's T1 and T2 choices folded into one, its search words
keep "T1", "T2", the terminal names and "klia2"); Other airports (every other non-STOLport airport); "Show
17 STOLports" closed (`<details>`; arrow keys walk only the rows on screen); a search lists every match,
STOLports included; footer "All 39 airports ›" and "Forget my airport" when one is remembered. Choosing
always navigates (D-7): a section asked for (`then`, `/airports?then=`) where the airport offers it, else
its hub; otherwise `sameSectionPath(path, next, nav.offered, nav.meeting)`. KLIA is chosen with terminal All.

**Search palette.** Empty state: "Ask the concierge" (opens the panel), then Find a flight, Terminal map,
Transport, Parking, Travel notices, labelled and linked from the site tree (`nodeHref` with the remembered
airport: sections under the network rule; "Find a flight" is always `/flights`, its one destination);
recent searches follow. Typing: grouped results as before; flight results have one Demo tag on their group
(the per-row tags went, HO-2) and the footnote "Flights are demonstration data" shows only while a flight
result is listed; text that reads as a question (`readsAsQuestion`: a "?" or an English or Malay question
word to open two or more words) ends the results with "Ask the concierge: “…”", which opens the panel and
asks it. The palette always ends with "Open the search page" (`/search`, with `?q=` when there is text).

**Concierge panel.** 4 suggested questions (Terminal 1 to Terminal 2, KL Sentral, a delay, a prayer room);
one privacy line "Nothing you type is stored. Privacy ›" (true with or without the service; once the service
is on, the panel keeps its "Answer on this device only" switch; turning it on is on the full page); "Open
full page ›" as words (it was an unlabelled arrow).

### Decisions taken (spec "should" items and gaps)

1. **The footer's directory is server-rendered with small client parts.** The first version rendered the
   whole directory from one client component: +1.2 to 1.3 KB gzip on every route, which put the home at
   +6.2 KB over HEAD `a5472a6` (SU-T4 allows +6). Now +0.7 to 1.0 KB (below), and about 20 client nodes
   hydrate instead of 160 links.
2. **Desktop footer: contact line and English / Bahasa Malaysia / Back to top share one row** (the mockup
   stacks them), and rows are 24 px (the mockup's 28). The mockup's footer measures 798 px at 1440 against
   the 680 px budget; with these two changes and the weighted columns it is 626 px (English) and 638 px
   (Malay). Same columns, titles, order, type and colours as the mockup.
3. **The unset button's accessible name is its visible "Choose airport"**, not AX-T10's "Choose an airport":
   a name that does not contain the visible words fails WCAG 2.5.3 (axe `label-content-name-mismatch`, seen
   in the first run). The two other names (spec wording) contain their visible words. For the lead to
   confirm (request below); `siteNav.airportButton.chooseName` is left unread.
4. **The chooser's "Your last choice" group is gone**; the remembered airport is marked (check,
   `aria-current`) where it stands. Its count description ("Search all 39 airports…") gave way to the
   remembered-on-this-device line (privacy), which was 12 px small print at the foot.
5. **"Forget my airport" stays in the chooser's footer** (shown only with an airport remembered): the only way
   back to network links.
6. **Choosing navigates from the home page too** (D-7 "from anywhere else to the hub").
7. **The concierge panel has no "turn on AI wording" switch**; the full page keeps it. The privacy line must
   stay one line (spec 2.8).
8. **The footer breadcrumb ends with the parent where the tree does not name the page** (flights, outlets,
   news articles) rather than guessing a name from the URL.
9. **CreditsSlot is a component pages place at the end of `<main>`**, not a layout slot: a Server Component
   page cannot hand content to the root layout. It sits at the bottom of `<main>` (`mt-auto`) and renders
   nothing when no asset needs a credit. No page of stream A renders a CC BY / BY-SA asset yet except the
   home, which A6 rebuilds (its on-photo credits move into the slot then).
10. **S0.1's two findings in stream A's files are fixed here**: the concierge's guide links pointed at
    `#{section}` while the guide pages render `id="section-{section}"` (every one landed at the top of the
    guide); the company overview `/corporate` was missing from the search index.
11. **The search index drops any document whose path now redirects** (`REDIRECT_SOURCES`):
    `/corporate/contact` still comes from stream C's `CORPORATE_SECTIONS` until C1 removes it.

### Measurements

- **Footer** (`round15-budgets.mjs --pages=/,/help,/notices,/kul,/search,/concierge,/journey,/offline
  --langs=en,ms --widths=390,1440 --airports=none`): 1440, 626 px English and 638 px Malay with the breadcrumb
  row (budget 680), 561 / 573 px on the home (no breadcrumb); 390, folded, 650 px English (budget 700) and
  666 px Malay (budget 760). With Help opened at 390: 1,278 / 1,294 px. The footer's height is the same with
  nothing, Penang or KLIA chosen (NV-T7 e2e). Chrome figures unchanged from A1 (home 191 / 136, other pages
  147 / 92, sticky 115 / 60). Every other failure in that run is a page's own step (heights and small print
  of `/help`, `/kul`, home, notices: A6, A7, B3, C1, C3).
- **First-load JavaScript** (`scripts/qa/first-load-js.mjs`, gzip), against A1 and against HEAD `a5472a6`:
  home 211.1 -> 212.1 KB (+1.0; +5.9 on HEAD's 206.2), help 179.8 -> 180.5 (+0.7; +5.6), KLIA hub 211.8 ->
  212.8 (+1.0; +5.9), journey 235.4 -> 236.3 (+0.9; +5.8). Within SU-T4's +6 KB, with little room left: A6
  removes the home's mode tabs and sections and should bring it down. The chooser, palette and panel are
  lazy chunks (not in the first load).
- **Layout shift**: opening and closing the chooser, 0 entries (e2e); the footer's airport swap changes no
  height; the button's labels are always in the DOM, so a state change resizes only the button.
- Screenshots looked at (deviceScaleFactor 1) beside the mockups, in
  `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/build/a/a3/shots/`:
  the footer at 1440 (English, Malay, `/help` and `/kul/transport`), at 390 folded and with Help open (both
  languages); the chooser at 1440 and 390 (English and Malay, STOLports open); the palette empty, with a
  question and with flight results (1440 and 390); the concierge panel (1440 English, 390 English and
  Malay); the header button in its three states. The mockup's desktop footer was rendered from `kul.html` at
  1440 for the comparison (`mock-footer-1440.png`).

### Tests run

- `npx tsc --noEmit` 0 errors (with the build's route types); `npx eslint` 0 problems; `npx vitest run` 89
  files, 1,236 passed (A1 ended at 84 / 1,209: +5 files, +27 tests).
- `e2e/round15-shell.spec.ts`: 46 passed (desktop project; it opens its own 390 and 1440 contexts).
- Owned specs, both projects, port 3721: `smoke`, `shell`, `concierge`, `speed-round5`, `ask-round13`,
  `handoffs`: 176 passed, 3 failed, fixed (the footer breadcrumb is a second "Breadcrumb" navigation on
  desktop; mapping below) and re-run green. `shell`, `concierge`, `ask-round4`, `ask-round6`, `verify-round7`,
  `polish-round10`, `round14-type`, `logo-round11`, and B's `pages-round11` and `polish2-round10`: 319
  passed, 11 failed: `ask-round6:159` x 6 (the gap answer's new destination: updated, re-run green),
  `ask-round6:418` x 2 (S0's expected sitemap failure), `shell:391` (A-15, desktop: the Help menu did not open
  under load; passed on re-run), `shell:599` (home CLS at 4x CPU, Malay, night: 0.016 under two busy workers,
  on the concept banner and the header's tools before hydration; 8 of 8 pass alone with `--repeat-each 2`;
  for A6, which rebuilds the home, to watch) and B's `pages-round11:156` (below).
- `round14-logos`, `round14-proportion`, `motion-round11`, `platform`, `round14-motion`, `smoke`, both projects: 351
  passed, 4 failed: `platform:212` x 2 (S0's expected sitemap failure); `round14-motion:628` M-T14 (phone: it
  clicked the first visible link to `/en/help`, which was the round-14 footer's; the folded footer keeps it
  under the closed Help heading, so the test now opens the heading first, as a visitor would; re-run green);
  `round14-motion:419` M-T6 on `/en/kul` (desktop: the reveal took 1,115 and 1,122 ms against "< 1,100", in 2
  of 5 runs). Measured outside the runner, 8 loads each way, the same reveal takes 965 to 1,086 ms with the
  footer as built and 970 to 1,048 ms with both footer renderings removed from the page: the footer does not
  slow it; the threshold leaves about a frame of room on this shared machine. For A8 to watch.
- `e2e/round15-budgets.spec.ts` (S0's) was not re-run: the header is unchanged since A1, and the footer's
  numbers are the budget script's above.

### Test mapping (old assertion -> new assertion)

| Old | Why | New |
|---|---|---|
| `e2e/smoke.spec.ts` "choosing an airport scopes the page and is remembered" (KLIA T1 and T2 rows, "Your last choice", the button "PEN … currently Penang", no navigation) | D-7, D-9, spec 2.3 | "choosing an airport goes to it and is remembered": KLIA one row, Penang chosen from `/en` goes to `/en/pen`, "Change airport" there, "Penang: sections and change airport" on `/en/help` (after a reload too), the remembered row marked `aria-current`; `round15-shell` NV-T6 |
| `e2e/smoke.spec.ts` "choosing from an airport page keeps the section" (button `/^KUL/`) | the button reads "Change" on airport pages | the same journey through "Change airport" and the "Choose an airport" dialog |
| `e2e/smoke.spec.ts:59` (`name: 'Choose airport'`) | | `exact: true`; the name is the visible words (decision 3) |
| `e2e/shell.spec.ts` A-02 label in name (`/^KUL/` on airport pages and `/en/concierge`) | spec 2.3 | "Change airport" / "Tukar lapangan terbang" on airport pages, "KLIA: sections and change airport" on `/en/concierge`; the visible words checked to be inside each name; axe |
| `e2e/shell.spec.ts:558` A-09 (`/Choose airport/`, dialog "Choose an airport") | | the button "Choose airport" (exact), the dialog "Go to an airport" (off airport pages) |
| `e2e/shell.spec.ts:519` A-30 (the page's visible breadcrumb) | the visible trail is the footer's on desktop (spec 2.7, 3.1); two "Breadcrumb" navigations until B and C remove theirs | the JSON-LD compared with the footer's trail |
| `e2e/concierge.spec.ts:75` (any "Breadcrumb" navigation) | same | desktop: the footer's trail "Home › Ask the concierge"; phone: the content-area back link until A7 |
| `e2e/ask-round6.spec.ts:153-157` (accessible toilet / tandas OKU to `/accessibility#…`; the same-page case on `/en/accessibility`) | spec 2.10: the `#not-published` block went | to `/about-this-prototype#gaps-kul`, focus on the anchor; the same-page case on `/en/about-this-prototype` |
| `e2e/ask-round13.spec.ts:79` (the header names "Terminal 2", then "Terminal 1") | the header's button names no terminal on airport pages | the map's own terminal switch (`input[value=T2]`, then `T1`) checked |
| `src/lib/search/search.test.ts:255`, `src/lib/concierge/engine.test.ts:626` (`/accessibility#not-published`) | spec 2.10 | `/about-this-prototype#gaps-kul` |

### Expected failures in other streams' specs

| Test | Why | Passes |
|---|---|---|
| `e2e/pages-round11.spec.ts:156` (B; phone: "the offline notice leaves the end of the page clear") | its coverage check keeps every `a, p, li` with a non-zero box; Chromium lays out the links inside a closed `<details>` (they are hidden by `content-visibility`, which keeps find-in-page working), so the folded footer's hidden rows count as "covered". No visible footer text is under the notice | when the check also asks `element.checkVisibility()` (or skips closed `<details>`); replacement checks: `round15-shell` NV-T7 (folded, closed, nothing under 14 px but the legal paragraph) |
| `e2e/polish2-round10.spec.ts:30` (B; the chip draws "KCH Kuching" without scripts) | still passes: `RouteAirportChip` is kept while B's band renders it | B1 removes it with the band (spec 2.3: the button reads "Change" there; `r15-a.css` paints it first) |
| `ask-round6:418`, `platform:212` | S0's expected sitemap failure (routes B5 and C5 build) | from I1 |

No other B or C spec was found reading the footer, the header's airport button or an unscoped "Breadcrumb"
navigation (`commerce.spec.ts:72` and `:228` scope theirs to `main`).

### Requests for integration

- **I1**: wire `SectionsSheet` into the header's button in its "sections" state (`airport-switcher.tsx`,
  `TODO(I1)`) and into the Menu sheet's airport row, which then reads "KLIA · Sections"
  (`siteNav.phoneMenu.airportSections`; `menu-sheet.tsx`, `TODO(I1)`); update `round15-shell`'s AX-T10 case
  marked `TODO(I1)`.
- **B1**: render `<PageType type="airport" />` (the button's first paint on airport pages reads it); stop
  rendering round 14's `RouteAirportChip` and `SyncAirportContext` with the band (spec 2.3: visiting an
  airport page does not change the remembered airport); then I deletes `route-airport-chip.tsx`.
- **B and C**: remove the content-area breadcrumbs from desktop (spec 3.1); keep the JSON-LD. Until then a
  desktop page has two navigations named "Breadcrumb" (AX-T2). Pages with CC BY / BY-SA photographs end
  `<main>` with `<CreditsSlot lang ids page />` (`src/components/shell/credits-slot.tsx`).
- **C4**: keep the guide section headings' ids `section-{id}`: the concierge links them through
  `guideSectionHref` (`src/lib/concierge/knowledge.server.ts`); `links-round15.test.ts` checks the form.
- **C1**: `CORPORATE_SECTIONS` still lists `/corporate/contact` (the search index filters it meanwhile).
- **Lead**: confirm decision 3 (the unset button's name "Choose airport", WCAG 2.5.3, against AX-T10's
  "Choose an airport").
- **I2**: dictionary keys left without a reader by this step (grep before deleting):
  `siteNav.airportButton.chooseName`, `shell.switcher.description`, `shell.switcher.lastUsed`,
  `search.seeAllResults`, `shell.footer.statementTitle`, `shell.footer.statementBody`,
  `shell.footer.transparency`, `shell.footer.contactsNote`, `shell.footer.helpCentre`,
  `shell.footer.photoCredits`, `shell.footer.backToTop`, `footer.passengers`, `footer.company`,
  `shellExtras.switcher.changeSuffix`.
- **A7** (this stream): the search page's empty state takes the palette's six quick links; the search
  index's "{section} at {airport}: not published" answers still link the airport's coming-soon page
  (`SECTION_GAP_TEMPLATES` in `documents.ts`), which spec 2.5 keeps out of navigation: point them at
  `/about-this-prototype#gaps-{code}` (or `#gaps`) there.

### Unfinished

Nothing in A3, A4 or A5 beyond the `TODO(I1)` seams the spec assigns to integration (the Sections sheet does
not exist on this branch). Not done here on purpose: the home (A6), the search, concierge, journey and
offline pages and the 404s (A7).
