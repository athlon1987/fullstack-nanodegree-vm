# Round 14 polish X2: the shops directory, lounge cards, logos and motion (fix group G2, 12 and 13 December 2026)

Spec: `docs/design/round14-spec.md` (binding; "Revised:" rules win); owner decisions D-1 to D-16 (every
default accepted). Ten items from the lead's review of the integrated build (V1 to V5), in G2's files:
`src/components/commerce/**`, the facilities directory's filter rail, the shop-dine and lounges routes,
their tests. Before-build: `.next-r14x2-base`, the build of `301b0e2` (polish X1's commit, HEAD when
this step began), port 3699. After-build: `.next-r14x2` (the fourth build of this step), port 3698.
Both `next start` with `METRICS_STORE=memory` and `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`. Every
item was reproduced on 3699 from its evidence and confirmed the same way on 3698. Round 13's code
(`d5ccf48`, exported with `git archive`, hard-linked `node_modules`) was built as `.next-r14x2-r13`
only for the same-session Lighthouse reference. Scripts, logs and screenshots: scratch folder
`r14/polish/X2`. `src/lib/motion/**` and `src/app/globals.css` are unchanged.

## Summary

| Item | Severity | Cause | Fix | Before → after |
|---|---|---|---|---|
| nojs-directory-empty (+ directory-hash-lands-at-top) | blocker | The tiles sat in a `<Suspense>` of their own (for sliced hydration); React's server renderer outlines a completed boundary over 500 bytes, after a shell over 12.8 KB, into a hidden segment at the end of the document that only its inline `$RC` script moves into place | No boundary: the tiles are plain elements in the shell (`PlainGroups`); the glide is a separate lazy chunk mounted only for a small result (below) | JavaScript off, `/en` and `/ms/kul/shop-dine`: page 2,974 / 3,054 px with **0** visible tiles (214 in `<div hidden id="S:4">`) → 19,598 / 20,959 px, **214** visible, no tile in a hidden segment. `#az-m`: scrollY 0 after 5 s → the M heading 143 px under the jump bar (1440) and 83 px (390) |
| type-sizes-shop-dine-over-8 | blocker | The plate's wordmark, its long-name step, the lot code and the outlet-page plate were sized in container units (`12.3cqi`, `10.13cqi`, `7.25cqi`, `8.75cqi`) | Steps of the scale chosen by the plate's width (`@container/plate`, in rem): wordmark 17 / 21 / 24 px from 10.625 and 12.1875rem (long names 14 / 17 / 19), lot line 12 px, outlet page 21 / 24 / 28 px from 16 and 19rem; the wordmark's line height 1.12 restored (below) | shop-dine 11 / 11 sizes (390 / 1440) → **8 / 8**; outlet page 9 → **8** (390), 8 → 7 (1440); all pages at 390 and 1440: see Measurements |
| lounge-plate-text-under-12px | blocker | `size="badge"` set `type-title-sm`, `min(1.0625rem, 9cqi)`, in an 80 to 128 px plate | The badge's name is `type-body-sm` 600 (14 px), a fixed step that grows with the text setting; 3-line clamp kept, `break-words` for a word wider than the 80 px plate | 7.02 / 8.57 / 11.34 px (320 / 390 / 1440) → **14 px** at all three, **17.5 px** at 125 %; lounges pages 8 → **7** sizes |
| wt1-services-plate-png | blocker | 29 brand marks and 6 airlines are Commons' PNG renders (F1); the test allowed only `.svg` | Tried once to fetch the originals (HTTP 429 both times, Retry-After 600 s, honoured); the test accepts `.png` only for a mark whose `fetched.json` record has a render; **decision 1 for the owner** | services-redesign2 "no outlet or lounge photograph is invented": fails in both projects → passes |
| directory-identical-tiles | major | The listing names brands several times (Burger King 6, Old Town White Coffee 4) and the tile showed only mark or name, category and terminal; casing varied by listing | On the server (`distinguishTiles`): a name listed more than once says where each one is on the plate's 12 px line (level and gate, the plan's own words; the lot code when two share a terminal and a label); an outlet under another brand's mark says its own words (McCafé, Duty Free Emporium); one casing per brand's spellings (the listed name stays in the link's name). The line follows the name in the link's name | en and ms: tiles that look like another **39** (19 groups) → **0**; repeated link names **20** → **0** |
| directory-replay-after-back | major | The hidden route (`<Activity>`) re-rendered with the next page's URL: the directory dropped the reader's filters out of sight and filtered again on Back, so tiles re-entered and Motion glided them from boxes measured while hidden | The directory keeps the query it read on its own page while the URL's path is another (`useOwnSearchParams`); Motion measures only when the reader's change count moves (`layoutDependency`); a tile's entry is a Web Animation with a played flag that survives the hide | Cafés, T1, T2, Lounges, Back (3 runs): 16 to 38 animations, 25 to 26 frames with tiles at opacity 0 or moved up to 600 px → **0** frames, no tile animation, the terminal choice "T2" in every frame |
| shop-dine-weight | major | Motion's components, `LazyMotion` and the glide shipped in the first load; `domMax` was fetched on every visit; every one-ink mark's file was requested at load as a CSS mask | The glide (and `RouteMotion`, `domMax`) loads only when the result is ≤ 48 tiles with motion allowed; one-ink masks are set when the tile comes within a window's height (`LazyInk`, with a `<noscript>` copy) | First-load JS **225.3 → 207.5 KB** (round 13: 202.0; target ≤ 218); Lighthouse and requests: see Measurements |
| filter-rails-cut-mid-row | major | Sticky rails taller than the window ended in a hard cut | `RailCue`: while more of the rail is below its end, a fade into the ground and a chevron at the rail's visible end (over its padding, taking no room); invisible at the end; `scroll-pb-14` keeps a focused control clear of it; a `CanvasText` line in forced colours | 1440 × 900 and 1280 × 720, en and ms, both rails: cut through "Books and magazines" / the "Terminal 1" chip → fade and chevron; at the end the last row whole |
| arabica-percent-tile | minor | The listing says "ARABICA"; the mark is a bare "%"; grouped by the listed name | The plate sets the brand's name "% Arabica" under the mark (`markNamed`); groups and sorts by the name shown (`shownName`) | Under "A", a bare "%" → under **"#"**, "% Arabica" under the mark |
| wt2-axe-target-size-at-end | minor | The jump bar's sticky container was the whole results block, so at the page's end it rested over the listing note's source links | The bar and the groups have their own container (`data-directory-list`), which ends with the last group | Links under the bar at the end: 3 → **0**; axe at the end with motion allowed, 1440, en and ms, light and dark: **0** violations |

## Items

### 1. nojs-directory-empty and directory-hash-lands-at-top (blocker)

**Reproduced** (`nojs.cjs`): JavaScript off, 1440 × 900: `/en/kul/shop-dine` 2,974 px tall, no tile in
`main`; the 214 tiles and 26 group blocks were all in `<div hidden id="S:4">` at the end of the
body. With JavaScript, 19,837 px. `/ms` the same (3,054 px). The outlet page (4 tiles in "More in
Cafes") and `/en/kul/lounges` (9 cards) were complete without JavaScript. `goto
/en/kul/shop-dine#az-m` stayed at scrollY 0 at 1440 and 390, both motion settings (the heading was in
the hidden segment when the browser looked for the fragment).

**Cause.** React's server renderer (`react-dom-server`, `flushSegment` / `isEligibleForOutlining`)
outlines a completed boundary when its own bytes exceed 500 and the bytes already flushed (the shell,
over 12,800 here) plus its own exceed `progressiveChunkSize` (12,800, not configurable through
Next.js). Any large Suspense boundary on a page with a large shell is therefore sent as a hidden
segment placed by `$RC`. Round 13 had the same boundary but its fallback was the whole directory,
so the shell held the list.

**Fix.** The tiles are outside any boundary (`directory-groups.tsx`, `PlainGroups`). The reason the
boundary was there (B6/F1: hydrate 214 tiles in slices) does not hold: Next.js calls `hydrateRoot`
inside `startTransition` (`next/dist/client/app-index.js`), so the page's hydration is a transition
and React yields between slices of it. A copy of the tiles as the fallback (round 13's way) was
rejected: it would add the 436 KB (16 KB gzip) tile segment a second time to a document the weight
item asks to shrink. The glide's own boundary (`<Suspense fallback={plain}>` around the lazy
`DirectoryGlide`) exists only on the client, for a result of at most 48 tiles, never in the server
HTML. S-T10 (the hydrated directory equals its static HTML until the reader chooses) and F2's held
filtered link pass unchanged (Tests).

**After**: JavaScript off, `/en` 19,598 px with 214 visible tiles, `/ms` 20,959 px with 214, no tile
in a hidden segment; with JavaScript the same heights ± 1 px. The full-page capture of the list
without JavaScript has no blank band (longest uniform run of rows inside the list under 160 px; the
one-ink marks come from their `<noscript>` copy, item 7). `#az-m`: scrollY 9,198 at 1440 (heading top
304 px, jump bar bottom 161 px, header bottom 68 px) and 15,237 at 390 (184 / 101 / 56 px), with
either motion setting. New tests in `round14-directory.spec.ts`: "Polish X2: the directory without
JavaScript" (shop-dine en and ms: more than 200 visible tiles, none in a hidden segment, no blank band;
`#az-m` lands on its heading under the bars at 1440 and 390; the outlet page and the lounges page
complete) and "a link to a letter" (with JavaScript, 1440 and 390, reduced motion).

### 2. type-sizes-shop-dine-over-8 (blocker)

**Reproduced** (`sizes.cjs`, `type-sizes.mjs`'s method): `/en` and `/ms/kul/shop-dine` at 390: 12
12.3975 14 17 17.3223 19 21 21.033 24 28 34 (11); at 1440: 12 13.775 14 17 19 19.247 21 23.37 24
40 48 (11); `/en/kul/shop-dine/kapten-batik` at 390: 9, with 12.3975, 21.033 and 31.15.

**Fix** (`logo-plate.tsx`): each size is a step of the scale chosen by `@container/plate` width
queries in rem. A step starts where F1's share of the plate reaches it, so no name takes more lines
than F1's three-line rule allows: base 17 px, 21 px from 10.625rem (21 / 170 = 12.35 % against
12.3 %), 24 px from 12.1875rem (24 / 195 = 12.3 %); the four long names 14 / 17 / 19 px (one step
down, at most 10 % of the plate); the small line `type-caption` (12 px); the outlet page's plate 21 /
24 / 28 px from 16rem and 19rem (19 / 21 / 24 for a long name; its plate is wider and less dense: 28
/ 0.88 × 304 = 10.5 % of the text width against the tile's 13.9 %), its small line `type-body-sm`.
Every size is already on these pages, so none is added. `data-wordmark` is not excluded in
`type-sizes.mjs`.

**The wordmark's line height.** F1 specified 1.12 (`leading-[1.12]`), but `cn` (tailwind-merge)
drops a `leading-*` class written before a font-size class, so every wordmark since F1 had the body's
1.47 (24.99 px at 17 px, measured on the before-build). With the new small line, "The Coffee Bean &
Tea Leaf" (three lines) plus "Level 1A, gate K" made two 320 px plates 4.3 px taller than 3:2 (S-T1).
`leading-[1.12]` now follows the size classes: three lines are 57 px at 17 px instead of 75, as F1
intended; every multi-line wordmark is set tighter than the builds since F1 showed it (decision 4).

**After**: shop-dine en and ms 8 sizes at 390 (12 14 17 19 21 24 28 34), 8 at 1440 (12 14 17 19 21
24 40 48), 8 at 320; the outlet page 8 at 390, 7 at 1440, 6 at 320; plate sizes 21 / 12 / 17 px at
390 and 1440, 17 / 12 / 14 at 320, the outlet plate 28 px (390, 1440) and 24 (320). At 125 % text the
sizes scale (21.25, 15, 17.5). New test: "shop-dine and an outlet page use at most 8 type sizes at
390 and 1440 px, every one a step of the scale" (no fractional plate size).

### 3. lounge-plate-text-under-12px (blocker)

**Reproduced**: `/en`, `/ms/kul/lounges` (9 plates) and `/en/pen/lounges` (2): the badge's name 7.02 px
at 320, 8.57 at 390, 11.34 at 1440, 8.82 at 390 with 125 % text (it did not grow: `min(1.0625rem,
9cqi)` in an 80 to 128 px plate).

**Fix** (`logo-plate.tsx`, `size="badge"`): `type-body-sm` 600, 14 px, not tied to the plate; the
three-line clamp stays (`data-clamp="listing"`: the card's heading beside it names the place in
full); 8 px padding a side and `break-words`, so "DaySleeper" or "Malaysia" (wider than the 64 px
line of an 80 px plate at 14 px) break inside the plate instead of overflowing it. Three lines are
60 px; the card's text column beside the plate is taller, so no card changes height (P-T1 passes).

**After**: 14 px at 320, 390 and 1440 on all three pages, 17.5 px at 125 %; lounges pages 7 sizes (12
14 17 19 21 24 and the h1). New test: "lounge plates set the name at 12 px or more at 320, 390 and
1440 px, and it grows at 125 % text" (also at most 8 sizes on each lounges page).

**Not done, outside G2's files**: the evidence's "`<p>` in lounge cards with no type-* of their own
compute 14 px" are not in `lounge-card.tsx` (all its paragraphs have a `type-*` utility): they are the
place cards of "Malaysia Airports' list" on the lounges page, `src/components/facilities/place-listing.tsx`
`Row` (the hours, location and links paragraphs, 14 px from the card's `type-body-sm`). That file is
outside this group's scope (only the facilities directory's filter rail is G2's); the fix is to give
those three paragraphs `type-body-sm` (or `type-caption`) of their own. Handed to the lead.

### 4. wt1-services-plate-png (blocker)

**Tried once** (`fetch-originals.log`, 12 December 22:58 to 23:23 UTC): `scripts/logos/fetch.mjs
--reuse-checks --only=<the 36 rendered marks>` without `--thumbs`, User-Agent "MAHBConceptPrototype/1.0
(https://github.com/athlon1987/fullstack-nanodegree-vm) image-research" (the approved one), at most
two attempts per file. The 36 file pages were accepted from the cache (licence verdicts unchanged).
The first original (`upload.wikimedia.org`) answered **HTTP 429** with `Retry-After: 600`; the script
waited 900 s and asked again: 429 again; it was stopped during its second wait. Two requests in all;
TLS and the proxy untouched. `fetched.json` and `src/assets/logos/` are unchanged, so no rebuild,
`logos.test.ts`, contact sheet or L-T1/L-T4 re-run was needed for new files.

**Fix** (`e2e/services-redesign2.spec.ts`): the test reads `scripts/logos/fetched.json` (as
`round14-logos.spec.ts` does) and expects `.png` exactly for the marks whose record has a `render`
(Commons' PNG render, F1), `.svg` for every other; still `alt=""` and `/_next/static/media/`. Not a
blanket pattern: a PNG for any other mark fails it. **Decision 1** below.

### 5. directory-identical-tiles (major)

**Reproduced** (`dupes.cjs`, 1440): en and ms, 19 groups of tiles that look alike (39 tiles: the same
mark or wordmark, small line, category and location line), 20 link names said twice or more (Burger
King, Fast food, Terminal 1, show on floor plan, three times). McCafé showed the Golden Arches with
"Fast food", like McDonald's beside it; Heinemann Duty Free Emporium only the Heinemann mark.

**Fix** (`commerce-view.server.ts`, `distinguishTiles`, run by `directoryViews`; `OutletView.note`,
`display`, `markNamed`):

- **Where it is** for every tile whose name (case, accents, quotes, punctuation and a trailing lot
  code ignored: "7-ELEVEN", "7-Eleven" and "7Eleven" are one) the directory lists more than once:
  the level and the gate or gates its plan area names, in the plan's words in the page language
  ("Level 1A, gate J" / "Aras 1A, pintu J", "gates A and B", "C gates", "Satellite mezzanine",
  "Level 3"). Two of one name in one terminal with the same label get their lot codes ("SAT-P-A11a"),
  including two Sonys on Level 3 of Terminal 2 told apart only by the side of security, which the
  link's name does not say. A name with a lot code keeps it (the listing's own name).
- **Its own words** for an outlet whose mark belongs to a brand it is not named after: in a mark's
  group with more than one name, every name but the usual one says the words the brand's name does
  not ("Duty Free Emporium"), or itself when they share none ("McCafé"); never a spelling of the brand
  ("Bath & Body Work" says nothing).
- **One casing** for the spellings of one brand that differ only in case (never all capitals when
  another spelling is not, then the commoner): "AHH YUM" shows as "Ahh Yum", "TEALIVE" as "Tealive".
  Only the plate and the sort use it; the link's name says the name as listed.

The line is the plate's existing 12 px small line (`data-plate-code`), so the tile's reservations and
S-T1 are unchanged. It follows the name in the link's name, as the lot code did since F1 ("Old Town
White Coffee, Level 1A, gate J, Cafes, Terminal 2, show on floor plan"): the lead suggested it after
the terminal, but axe's `label-content-name-mismatch` (WCAG 2.5.3, in the suite's tags) needs the
plate's visible words contiguous in the name, which is why F1 moved the code there. The Malay words
come from the content (`place.level.name`, `place.area.name`), so no dictionary key was needed.

**After**: en and ms, 0 tiles that look like another, 0 repeated link names. New unit test
(`commerce-view.test.ts`: every KLIA tile differs in mark or shown name, small line, category,
terminal and side; Old Town White Coffee's four lines in both languages; McCafé, Duty Free Emporium;
one casing for Ahh Yum) and e2e test "every tile differs from every other in what it shows and in its
link name (en, ms)". S-T1 and S-T3 pass (S-T3's Starbucks example now says "gates G and H").

### 6. directory-replay-after-back (major)

**Reproduced** (`replay.cjs`, 1440, motion allowed, 3 runs): tick Cafés, T1, T2 (20 tiles), the
tiles in view, Lounges by a client link, 1.2 s, Back. Every run: 16 to 38 new animations in the
directory (`li` opacity 0 → 1 and group transforms), 25 or 26 frames with 4 tiles at opacity 0 and
moved, up to 512 to 600 px (layout projection from boxes measured while hidden).

**Cause.** While the route was hidden, the URL store notified the directory as the next page's URL
was written (its subscription was still connected in that commit), so it rendered the next page's
empty query out of sight: "Both", every café. On Back it read the real query and filtered again: the
T2 tiles re-entered (Motion's `initial` state) and, since Motion measures on every render when
`layoutDependency` is undefined, it glided every tile from boxes measured in the hidden render.

**Fix**: `useOwnSearchParams` (`outlet-directory.tsx`) holds the query the directory last read while
the URL's path was its own; the glide's tiles and groups take `layoutDependency={changeCount}` (the
reader's changes), so a render that is not a change measures nothing; a new tile's entry is a Web
Animation (`scale` and opacity, so it never fights Motion's `transform`) behind a `played` ref that
survives the hide, as the board's rows (`BoardRowItem`) do.

**After** (same probe): 0 frames with a tile below opacity 1 or moved, in 3 of 3 runs; the only
animations seen were the plates' hover shadow transitions under the probe's pointer. New test "glide,
go to another page, Back: no tile animates and every tile is at opacity 1 in every frame; the
terminal choice holds". F-T18 and the board's motion specs are untouched (`src/lib/motion/**`
unchanged; `RouteMotion`'s API as before).

### 7. shop-dine-weight (major)

**Fix, three parts**:

1. **The glide on demand.** `DirectoryGlide` (`directory-glide.tsx`, with `RouteMotion
   features="layout"`, `LayoutGroup`, `AnimatePresence`, `m.li`, `m.div`) is a `lazy()` chunk
   rendered only when the result has at most 48 tiles, motion is allowed and DOMContentLoaded has
   fired (spec 7.4: no change can glide otherwise; M-T9: never before DOMContentLoaded). The whole
   directory (214), a terminal (114) or a kind (94 or 120) load neither it nor `domMax`; `?q=coffee`
   (20) loads both after the event (675 to 960 ms after it in three M-T9 runs; at 6x CPU, event at
   1,156 ms, both chunks at 2,870 ms). The event is read from a listener installed when the module
   first runs (or the navigation entry, for a module first run after it), not from `readyState`:
   on this 880 KB document React hydrates while the browser still parses, and "interactive" came
   seconds before the event on a busy thread. If the chunk fails, the plain groups stay (spec 7.5
   rule 7). The crossfade of a large change is the directory's own Web Animation, as before.
2. **Marks near the window only.** A one-ink mark in a tile is drawn by `LazyInk`: its mask URL is set
   when the tile comes within a window's height (one shared `IntersectionObserver`); the static HTML
   names the file only in a `<noscript>` copy, so without JavaScript every mark is drawn (item 1). The
   span has no ink class until then (a mask-less ink span would be a solid block). Colour marks were
   lazy `<img>` already. `content-visibility: auto` on the plates was tried first and rejected: a
   full-page capture (M-T4) left every skipped plate blank.
3. **The document.** Not shrunk further: the RSC data of the 214 places (47 KB of the 83 KB gzip
   document, F2) is what the client filters; dropping fields it does not read (`sourceIds`) would
   save little after gzip (the strings repeat) and change the shared view type. The document grew
   slightly with the small lines (Measurements).

**After**: see Measurements (first-load JS, Lighthouse, requests and bytes).

### 8. filter-rails-cut-mid-row (major)

**Reproduced** (`rails.cjs`, scrollY 1,400): shop-dine at 1440 × 900, the rail's scroll box 752 px
tall with 1,668 px (en) / 1,756 px (ms) of content, ending at y = 884 through "Books and magazines";
facilities' card cut through the "Terminal 1" chip; the same at 1280 × 720 (572 px box).

**Fix**: `rail-cue.tsx`, the rail's last child in both rails (`outlet-directory.tsx`'s `aside`,
`facilities-directory.tsx`'s filter `section`). It sets `data-rail-more` on the rail while more of it
is below its visible end (scroll and resize observed; no React state, so scrolling re-renders
nothing) and shows, pinned to that end over the rail's padding (`sticky -bottom-1`, `-mt-14 h-14`:
it takes no room), a fade into the ground behind the filters (the page, or the facilities card's
surface) and a chevron; scrolled to the end it is invisible and the last row, or the card's rounded
bottom, is whole inside the window (the rails' `max-height` already ends them inside it). Pointer
events pass through; `aria-hidden` (every filter is in the rail); `scroll-pb-14` scrolls a control
reached by Tab clear of it; forced colours draw a `CanvasText` line at the end. Phones keep the sheet.

**After**, by eye at 1440 × 900 and 1280 × 720, en and ms, both rails (`rails2/`): the row under the
fade is dimmed and the chevron says more follows; at the end the last row and the card's bottom
whole. New test "a rail taller than the window says more filters follow, and ends whole at its end"
(1440 × 900 and 1280 × 720; the last control, focused, inside the rail's visible part).

### 9. arabica-percent-tile (minor)

**Reproduced**: the tile showed only "%" and "Cafes", between "Airside Shop" and "Asia Street
Cooking" under "A"; the same in "More in Cafes" on `/en/kul/shop-dine/paul-le-cafe`.

**Fix**: `SYMBOL_MARKS` (`outlet-mark.ts`: marks that are a bare symbol) gives the view `display: "%
Arabica"` (the manifest's brand name) and `markNamed`; the plate sets the name as the wordmark under
the mark (the same step sizes); `groupAz`, `compareNames` and `azKey` use the name shown
(`shownName`). The link's name stays "ARABICA, Cafes, …" (label in name: axe drops the "%").

**After**: under "#", first, before 4Fingers and the 7-Elevens; the plate reads "%" over "% Arabica"
(`groups1/group-hash-en-1440-light.png`). Unit test (`commerce-view.test.ts`) and in the e2e
lookalike test.

### 10. wt2-axe-target-size-at-end (minor)

**Fix**: `data-directory-list` wraps the jump bar, the groups and the empty states; the listing note
(with the source links) follows outside it, so the bar's sticky range ends with the last group.

**After**: at the page's end with motion allowed, 1440, en and ms, light and dark: no link of the note
under the bar, axe 0 violations (new test). S-T2 (focus lands under the sticky bars) passes.

## Files

| Path | Change |
|---|---|
| `src/components/commerce/outlet-directory.tsx` | No Suspense round the tiles; `useOwnSearchParams`; the lazy glide only for ≤ 48 tiles with motion allowed (plain groups as its fallback and if it fails); no Motion import; `data-directory-list`; the rail's cue and `scroll-pb-14` |
| `src/components/commerce/directory-groups.tsx` (new) | `PlainGroups`, `GroupFrame`, `GroupHeading`, the grid and item classes |
| `src/components/commerce/directory-glide.tsx` (new) | The glide: `RouteMotion features="layout"`, `layoutDependency`, the tile entry as a Web Animation with a played flag |
| `src/components/commerce/rail-cue.tsx` (new) | The rails' end cue |
| `src/components/commerce/lazy-ink.tsx` (new) | One-ink marks set near the window, a `<noscript>` copy |
| `src/components/commerce/logo-plate.tsx` | Scale steps by plate width, line height 1.12 after the sizes, the small line (`note`), the named symbol mark, the badge at 14/600, `LazyInk` in tiles, `data-logo-ink` |
| `src/components/commerce/outlet-tile.tsx` | The plate's shown name and small line; the small line after the name in the link's name |
| `src/components/commerce/commerce-view.ts` | `OutletView.display`, `note`, `markNamed`; `shownName`; grouping and sorting by it |
| `src/components/commerce/commerce-view.server.ts` | `distinguishTiles` (casing, own words, where), run by `directoryViews` |
| `src/components/commerce/outlet-mark.ts` | `SYMBOL_MARKS`, `brandDisplayName` |
| `src/components/commerce/commerce-view.test.ts` | "% Arabica" under "#"; no two KLIA tiles alike (en, ms) |
| `src/components/facilities/facilities-directory.tsx` | The filter rail's cue and `scroll-pb-14` only |
| `e2e/round14-directory.spec.ts` | 12 new tests ("Polish X2: …"); S-T3 and S-T5 (the Starbucks name with its small line, the ink element), S-T9 (the ink element, waits for its mask), S-T7 (no features chunk for 114 tiles), M-T9 (no Motion chunk for the whole directory; the `domMax` chunk, now found by `resolveTargetDelta`, after DOMContentLoaded for a small result; DOMContentLoaded read from the navigation entry through an observer, because `page.clock` fakes `performance.now()` and empties `performance.getEntriesByType`: the old listener's time was seconds ahead of the resource entries' timeline) |
| `e2e/services-redesign2.spec.ts` | `.png` only for a mark with a recorded render |

## Measurements

| Check | Before (`.next-r14x2-base`) | After (`.next-r14x2`) |
|---|---|---|
| First-load JS, shop-dine (`first-load-js.mjs`, gzip -9; round 13 202.0, spec 7.3 ≤ 218) | 225.3 KB | **207.7 KB** (−17.9 KB; round 13 + 5.7) |
| First-load JS, other routes changed | | facilities 189.0 → 189.4 (the rail's cue), the outlet page 184.0 → 184.3 (`LazyInk`), design system 224.1 → 224.3; no other route moves by 50 B or more |
| First-load CSS, both stylesheets, gzip -9 (M-T9 ≤ 41,267 B) | 41,021 B | **41,133 B** (+112: the plate's container-query steps and the rail's cue) |
| Shop-dine document, raw / on the wire | 878,337 / 83,072 B | 908,122 / 84,041 B (+969 B on the wire: the plates' small lines, the `<noscript>` masks) |
| Route table (A-T12) | | identical (237 lines; shop-dine still `○` per airport) |
| Type sizes, all pages (`type-sizes.mjs`) | shop-dine 11 / 11 (390 / 1440) | **310 pages at 390 and 1440: none over 8** (390: 4 sizes 2 pages, 5: 45, 6: 159, 7: 74, 8: 30; 1440: 2, 60, 124, 88, 36) |

**Lighthouse mobile, `/en/kul/shop-dine`** (`scripts/qa/lighthouse.mjs`, 3 runs each, interleaved one
run at a time; `lh-session*.log`, `lh/` in scratch). Session 1 against round 13's code (13 December
00:30 UTC), session 2 against the before-build (00:50 UTC):

| Build | Performance | FCP (ms) | LCP (ms) | TBT (ms) | CLS | Bytes | Requests (scripts, images) |
|---|---|---|---|---|---|---|---|
| Round 13's code (S1) | 86, 92, 92 | 1,364, 1,367, 1,364 | 3,810, 3,052, 3,041 | 180, 142, 143 | 0.017, 0, 0 | 623,073 | 42 (26, 2) |
| This step (S1) | 89, 89, 92 | 1,514, 1,512, 1,511 | 3,680, 3,700, 3,333 | 40, 98, 44 | 0.003 | 684,006 | 49 (31, 4) |
| Before-build (S2) | 87, 87, 89 | 1,512, 1,508, 1,513 | 3,838, 3,393, 3,404 | 112, 252, 151 | 0 | 951,713 | 80 |
| This step (S2) | 92, 92, 91 | 1,514, 1,510, 1,519 | 3,265, 3,331, 3,283 | 45, 43, 121 | 0.003 | 684,006 | 49 (31, 4) |
| **Medians** | r13 92 / before 87 / **after 92 and 89** | r13 1,364 / before 1,512 / after 1,512 | r13 3,052 / before 3,404 / **after 3,680 (S1), 3,283 (S2)** | r13 143 / before 151 / **after 44, 45** | | r13 623 KB / before 952 KB / **after 684 KB** | r13 42 / before 80 / **after 49** |

Against the before-build: 268 KB and 31 requests fewer (the marks: 4 images, 33 KB, instead of the
evidence's 30, 239 KB), TBT −106 ms, LCP −121 ms. Against round 13's code: TBT −99 ms; FCP +148 ms
(the document is 17 KB larger on the wire: every tile in the HTML, D-14; the main stylesheet is under
the two-trip size in both, 41,271 against 41,105 B on the wire); LCP +628 ms in S1 (median of six
after-runs over both sessions 3,332 ms: +280 ms); 5 more scripts (36 KB: round 14's Motion and tile
code). Decision 7. The CLS of 0.003 is the site header's own shift (`div.ml-auto`, the actions moving
when the header hydrates, 0.0026 at about 1 s, in both builds: on the before-build it fell inside the
500 ms after load that counts as input); X1 listed it for the shell.

## Tests

Builds `.next-r14x2` 1 to 7 (the seventh is the final one; every number in this log is from it unless
stated), port 3698; logs `e2e-*.log` in scratch.

| Check | Result |
|---|---|
| `npx tsc --noEmit`, `npx eslint` | 0 errors, 0 problems |
| `npx vitest run` | **70 files, 1,066 tests pass** (X1: 1,064; +2 in `commerce-view.test.ts`) |
| Playwright, both projects, 3 workers, final build: `round14-directory`, `commerce`, `services-redesign2`, `round14-logos`, `round14-proportion`, `round14-type`, `round14-motion` (`e2e-final.log`) | **338 passed, 0 failed**, 82 skipped (the projects' own skips), 19.8 min |
| The same seven specs on build 4 (`e2e-run2.log`) | 334 passed, 4 failed: M-T9 (the glide's chunks fetched before DOMContentLoaded; fixed, below), S-T5 in both projects (the test's Starbucks name lacked its new small line; updated), and M-T2 on `/en/kul/flights` (phone: the board's filter chip counts at opacity 0.75 at load). The last is the board's (G1): it fails on the before-build too (3 of 3 repeats on port 3699) and passed in the final run |
| M-T9 on the final build, alone, 3 repeats | 3 of 3: `domMax` requested 675, 960 and 713 ms after DOMContentLoaded |
| The 12 new tests on the before-build (port 3699, desktop) | 9 fail (no JavaScript, `#az-m` without JavaScript, type sizes, lounge plates, lookalike tiles, replay after Back, both rails, the bar at the end); 3 pass there (the outlet and lounges pages without JavaScript, which were complete; `#az-m` with JavaScript, where the browser finds the heading once `$RC` has placed it in this harness) |
| Route table (A-T12) | unchanged against the before-build |
| By eye (`final/`, `groups1/`, `rails2/`, `shots3/`) | the T group at 1440 (tealive "Level 1A, gate Q" / "Level 3", The Coffee Bean & Tea Leaf at two gates, The Flying Emporium "gates A and B" / "Level 2"), the O group in Malay at 390 ("O'Briens pintu C / Aras 5 / Aras 3", Old Town White Coffee at three gates), "#" with "% Arabica", the dark theme at 1440, a lounge card at 320 ("Plaza Premium" at 14 px), the rails' ends, the list without JavaScript (Lancôme drawn from its `<noscript>` copy) |

## Decisions for the owner

1. **29 shop marks and 6 airline marks stay PNG** (Commons' own renders, F1), against spec 8.2 and
   L-T4's "SVG served as image/svg+xml": `upload.wikimedia.org` answered HTTP 429 (Retry-After 600 s)
   to both requests for an original on 12 December. The renders are credited as such on `/credits`,
   at most 12 KB each, served from `/_next/static/media/` with the immutable cache and
   `image/png`. When the originals can be fetched: `fetch.mjs` without `--thumbs`, `build.mjs`, the
   contact sheet, `logos.test.ts`; the test then expects SVG for every mark whose record loses its
   `render`.
2. **The plate's small line names where a repeated brand is**, in the plan's words, and the link's
   name says it right after the name (not after the terminal, as suggested), for WCAG 2.5.3.
3. **One casing per brand on the plate** ("Ahh Yum" for "AHH YUM"); the link's name keeps the listed
   name. "% Arabica" is shown under its mark and filed under "#".
4. **Wordmarks are set at line height 1.12**, as F1 specified; since F1 they had shown at 1.47
   (tailwind-merge dropped the class), so three-line names are now visibly tighter.
5. **Motion's glide code is fetched only when a result can glide** (at most 48 tiles); the first
   change from a larger result into a small one crossfades (as before) and the next one glides.
6. **One-ink marks load as their tiles come near the window**; with JavaScript on, a mark scrolled
   to very fast may appear a moment after its tile.
7. **Shop-dine's Lighthouse LCP is still later than round 13's code**: +628 ms in session 1, +280
   ms on the median of all six runs of this build (3,332 against 3,052 ms), FCP +148 ms. What is
   left is the document (17 KB more on the wire: every tile in the HTML, D-14) and round 14's scripts
   (5 more, 36 KB). First-load JS is within budget (207.7 KB, ≤ 218) and TBT is 99 ms lower than
   round 13's. Options: accept; or move the gate panel's flight feed (part of the directory's 28 KB
   chunk) behind a saved departing flight; or a lighter tile markup (fewer elements per tile).

## Unfinished

- `place-listing.tsx` paragraphs on the lounges page (item 3): outside G2's files, handed to the lead.
- The site header's own load shift (0.0026, `div.ml-auto`), now outside the 500 ms window in
  Lighthouse on shop-dine: the shell's (X1 listed it).
- M-T2 on `/en/kul/flights` (phone): the board's chip counts at opacity 0.75 at load, intermittent,
  also on the before-build: G1's.
- The marks' SVG originals (decision 1).
