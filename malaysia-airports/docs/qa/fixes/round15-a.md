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
