# Round 14 polish X1: the flights board (fix group G1, 12 December 2026)

Spec: `docs/design/round14-spec.md` (binding; "Revised:" rules win); owner decisions D-1 to D-16 (every
default accepted). Thirteen items from the lead's review of the integrated build (V1 to V5), all in
the board's own files. Before-build: `.next-r14x1-base`, the build of `746b024` (polish F2's commit,
HEAD when this step began), served on port 3697. After-build: `.next-r14x1`, port 3696. Both `next
start` with `METRICS_STORE=memory` and `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`. Every item was
reproduced on 3697 from its evidence first and confirmed the same way on 3696. Scripts, logs and
screenshots: scratch folder `r14/polish/X1` (`base/` and `after/`). Clock: the suite's instant,
18 November 2026 09:40 at KLIA, unless stated.

## Summary

| Item | Severity | Cause | Fix | Before → after |
|---|---|---|---|---|
| board-hold-note-cls | blocker | The footer line inserted "Updates wait while you are on a flight row." while the pointer rested on a row, in flow | The live and the held line share one grid cell, the inactive one `invisible` and `aria-hidden`; the reader's own Pause still swaps in its sentence (that follows input) | Pointer on and off the last row, 3 cycles: shift per transition 0.002 to 0.069 → **0** (en, ms; 390, 768, 1440) |
| wt1-home-preview-chip-test-stale | blocker | F2 made the status word a bare text node; the test wrote into `span:last-child`, the 8 px dot | The word is `<span data-status-label>` again (it inherits tone and `nowrap`); the test writes there and asserts it wrote | pages-round11 "every status chip fits": 4 of 4 fail → pass, both projects |
| board-times-out-of-order | major | Rows were sorted by scheduled time (B3 decision 1) while line 1 shows the time that applies | Sorted by the time that applies when the list is built, each row's hour frozen with it; spec 5.6 Revised | Times earlier than the row above in the first 30 rows: 4 (d) and 5 (a) → **0**; 60 rows 4 and 6 → 0 |
| board-wide-duplicate-airline-name | major | `.br-aw` (the airline column) was rendered for every row, also where the wide plate is the name plate | Rendered only when the wide plate shows a logo | Rows at 1440 repeating the airline: up to 17 of the first 30 per board (13 on `/en` departures by the new test) → **0** |
| board-show-more-late-shift | major | F2's 450 ms hold added rows after the input window and pushed the end block and footer | The rows not drawn yet keep their exact height (`data-board-pending`, rows × `--row-h` + dividers × `--spacing-board-divider`) from the click's first commit | Counted shift 0.0094 at +525 to 552 ms (1920 × 1080), 0.0126 at +530 to 548 ms (1680 × 1050) → **0** (3/3 each) |
| ft12-intermittent | major | Frames that start rising rows' layers and lay out more rows | The rows that ease in arrive three a frame (not five); F2's hold kept (its shift is gone, above); the pill's Motion is no longer in the board's render | F-T12 alone, 10 runs from a fresh server: **10 of 10**, no long task at all; at 6x CPU (a margin probe) longest task 107 → 64 ms |
| mt9-first-load-js-board | major | `RouteMotion` (`LazyMotion`, `MotionConfig`), `AnimatePresence` and `m.div` served only the updates pill | The pill with its motion is its own chunk, loaded once the list exists; the rows' readiness is the board's own; the day-list code moved out of the module the home imports | Board **234.9 → 217.0 KB** (round 13 + 12.3 KB, budget + 16: **M-T9 met**); home −0.4, journey −0.4, flight page −0.5 KB |
| board-load-shift | minor | The window line's skeleton was 7rem wide; then the freshness line and the actions changed in place | Skeleton as wide as the default window line (generated content, tabular figures); the freshness line and the actions are new elements on the first answer | 0.0052 (en), 0.0077 (ms) at 1440 → **0** at 390 and 1440, en and ms |
| night-first-divider-not-now | minor | "Now" only on the group holding the current hour | "Now · {time}" on the group of today holding the current hour, else the first group of today reaching the board's start | 01:40 KLIA departures "From 02:00" → "Now · 01:40"; Penang arrivals 23:30 "From 22:00" → "Now · 23:30" |
| board-weave-ornament | minor | `WeaveTexture` in the board's corner | Removed from `flight-board.tsx` (`patterns.tsx` untouched) | 0 weaves under any board |
| preview-gate-misaligned | minor | Rows of single-terminal airports have no terminal badge | The wide row keeps an invisible badge-sized slot for them | "Gate" x at 1440: 993 and 1025 → 1025; at 1024: 684 and 716 → 716 |
| codeshare-pill-overflow | minor | 6 px gap and 6 px padding: "MH 2822 +1" was 96 px in a 92 px column | 4 px gap, 4 px padding, text still 12 px | Pill 4 px past the cell, 6 px from the place → 2 px inside, 12 px from the place |
| malay-board-search-placeholder | minor | "Penerbangan atau bandar" is 204 px; the field has 143 (360 px) and 173 (390 px) | "Kod atau bandar" (129 px) | Cut at 360 and 390 → fits |

## Items

### 1. board-hold-note-cls (blocker)

**Reproduced** (`hold.cjs`): `/xx/kul/flights?dir=a`, every row rendered, the pointer moved onto
the last row and 260 px below it, three cycles. Before, shift per transition: en 0.0051 (390), 0.0687
(768), 0.0020 (1440); ms 0.0539 (390), 0.0248 (768), 0.0629 (1440); the footer line was 85/65/45
px (en) and 105/65/65 px (ms) with the note and 20 px less without it, and the site footer moved with
it. Where the height did not change (en 1440, ms 768) the sentence after the note still reflowed
(`#text` sources). The wheel-scroll repro (mouse over the board, wheel to the end) measured 0 before
and after in this harness (headless Chromium does not send a pointer event under a resting mouse
while the page scrolls); the hover repro has the same cause and was the one used.

**Fix** (`flight-board-explorer.tsx`, the `footer`): the line is drawn twice in one grid cell
(`[grid-area:1/1]`), "Showing 30 of 125 arrivals today · Times are airport time…" and the same line
after "Updates wait while you are on a flight row.", the inactive one `invisible` and `aria-hidden`.
The cell is as tall as the longer, whichever shows. When the reader presses Pause, the paused
sentence ("Live updates paused. Nothing on the board changes until you resume.") takes the held
one's place: that change follows input (a click or a key), so it may change the height, and the
pointer moves nothing while paused. WCAG 2.2.2 is unchanged: the hold, Pause and Resume work as
before, and the line still says why updates wait.

**After**: 0 in every case (`after/hold-final.json`); the footer block keeps one height in every
hold state: en 85, 65, 45 px and ms 105, 65, 65 px at 390, 768, 1440 (before: the same with the note,
20 px less without it at en 390 and 768, ms 390 and 1440). New test in `round14-board.spec.ts`:
"F-T7: the pointer entering and leaving a row moves nothing", every row rendered, the pointer on the
last row and 260 px below it three times, en and ms at 390, 768 and 1440: CLS ≤ 0.01 and the line's
height constant, and the held sentence shown while the pointer rests on a row. On the before-build
it fails (en 390: 0.0367).

### 2. wt1-home-preview-chip-test-stale (blocker)

**Reproduced**: `pages-round11.spec.ts` "every status chip fits" failed 4 of 4 on the before-build
("en at 1024, longest labels: chips cut", text "Daftar masuk ditutupFinal call": the label written
into the dot).

**Fix**: `FlightStatusText` (`flight-status-pill.tsx`) renders the word as `<span
data-status-label>`; it carries no class (it inherits the tone, the weight and `nowrap` from the
status element). The test writes the longest Malay labels into `[data-status] > [data-status-label]`
and now asserts it wrote at least one (it could not pass for nothing). Same widths, same checks.
One element more per row (F2 had taken it out); F-T12 passes (item 6).

**After**: passes in both projects; `round14-board`, `flights` and `flight-round5`, which read the
status, pass.

### 3. board-times-out-of-order (major): B3 decision 1 replaced

**Reproduced** (`facts.cjs`, phone): `/en/kul/flights?dir=d` opened 11:35 (was 09:45), 09:45, 09:50,
12:00 (was 10:15), 10:20 … under "Now · 09:40", then "From 11:00". Rows shown earlier than the row
above: first 30 rows 4 (departures) and 5 (arrivals), en and ms; 60 rows 4 and 6.

**Decision replaced.** B3's decision 1 ("order stays by scheduled time") is withdrawn: it was a
stream decision, not one of D-1 to D-16, and spec 5.6 Revised says the list is sorted by the time that
applies, with order and hour groups frozen between the reader's actions. Now:

- The list is sorted by the time that applies (`appliedTime`: the expected time, the scheduled one for
  a cancelled flight, as line 1 shows; ties by scheduled time, then id) when it is built: the first
  answer, a filter, direction or search change, "Refresh list", "Show earlier flights today", the way
  back to a row, a reload.
- Each row's hour is read then too (`hourKey`, the hour of the time that applies) and kept with the
  list (`BoardList.hours`), so the dividers are frozen as well; a delay that arrives later leaves the
  row in its place and under its divider, and the row shows its new time there.
- A refresh compares the frozen ids with a rebuild (`listChanges`); a row a rebuild would move now
  counts towards "{n} updates" (F-T8). A move counts once: the rows outside the longest run the two
  lists keep in the same order, so one delayed flight passing five others is one update, not six
  (the old count was "rows out of place").
- "Show tomorrow's departures" appends the next day's rows, sorted, after today's; a row whose hour
  would go back (today's flight delayed past midnight, then tomorrow's 00:10) joins the group above,
  so no hour has two dividers.
- Line 1 stays the time that applies (spec 5.2); the struck old time and "was 09:15" are unchanged.

**Kept**: `headHours` (B3 decision 3), now at five rows (decision 2 below); F-T13 (four complete phone
rows at 09:40, strip hidden; three with the alert), F-T16 (the quiet night) and the hash return pass.

**After**: 0 rows earlier than the row above in 60 rows, en and ms, both directions. New test: the
list as built is in the order of the time each row shows (60 rows, en and ms, both directions,
"+1" and "−1" counted as days), then two 30-second refreshes with the clock moved on: the same ids in
the same order and the same hour groups. Unit tests: `sortByAppliedTime`, `hourKey` by the time that
applies, the day list's order, `listChanges` counting moves once, `hourKeyAtOrAfter`.

### 4. board-wide-duplicate-airline-name (major)

**Reproduced**: at 1440 px the wide row showed the name plate and the airline column, "Malaysia
Airlines" twice, "Batik Air" beside "Batik Air Malaysia", "Cathay Pacific" twice: 12, 17, 11 and 17
of the first 30 rows of `/en|ms/kul/flights?dir=d|a` (`facts.cjs`; its loose probe also counted two
"Gate"/"Gate closed" pairs, which are not repeats).

**Fix** (`flight-row.tsx`): the `.br-aw` span is rendered only when the wide plate shows a mark
(`fit.boardWide`); for MH, OD and CX the plate is the name. EK, EY and BI (name on the small plate,
logo on the wide one) keep the column. The link's name is unchanged.

**After**: new test, at 1440 px no row repeats a visible text and no row shows both a name plate and
the airline column (en and ms, both directions), and some rows still show the column: passes; on the
before-build it fails with 13 rows on the first board. F-T1, F-T3, F-T4 and F-T15 pass.

### 5. board-show-more-late-shift (major)

**Reproduced** (`showmore.cjs`, motion allowed, scrolled to the page's end, "Show 30 more" clicked):
counted shift (no recent input) 0.0094 at +525, +533, +552 ms (1920 × 1080) and 0.0126 at +530,
+530, +548 ms (1680 × 1050), sources the block after the list and the board's footer; 0 at 1536 × 864
and 1440 × 900 (the button is not in view at the page's end there).

**Fix** (`flight-board-explorer.tsx`): while rows of the list are still to be drawn (a page reaches
the DOM a few rows a frame), an `aria-hidden` block `data-board-pending` after the last drawn row
holds their exact height: rows × `var(--row-h)` + the dividers they bring × `var(--spacing-board-divider)`
(both are fixed heights in every layout and text size; F-T1). It appears in the commit that follows
the click and shrinks by exactly what each chunk adds, so the list's height is final at once and
nothing below it moves afterwards, however long the rows take. F2's hold (the rows after the rising
ones wait for them, 450 ms) is kept, so no long task comes back (item 6). It also covers "Show earlier
flights today", "Show tomorrow's", "Refresh list" and the way back, which catch up the same way. The
sentinel is rendered once the list has caught up, as before.

**After**: counted shift 0 in 3 of 3 runs at both sizes; the input's own shifts are at +20 to +80 ms.
New tests at 1920 × 1080 and 1680 × 1050 (CLS ≤ 0.01, shifts within 500 ms of input left out, as
CLS does): pass; on the before-build the 1680 one fails (0.0126); at 1920 the before-build's 0.0094 is
just under the limit.

### 6. ft12-intermittent (major)

**Reproduced**: on this quiet machine F-T12 passed 5 of 5 on the before-build (`base/ft12.log`), so
the intermittent failure did not show here. A margin probe (`margin.cjs`: "Show 30 more" with motion
allowed, longest task after the click, 5 runs) found it at 6x CPU: 4 of 5 runs with a long task,
107, 69, 61 and 96 ms (none at 4x).

**Fix**: F2's decision-2 option "add the animated rows in smaller commits": the rows that ease in
arrive three a frame (`ANIMATED_CHUNK`), the rest five a frame after the hold, each chunk in a
transition as before. Item 5 removed the reason the hold could not stay. Item 7 took `RouteMotion`,
`AnimatePresence` and `m.div` out of the board's tree (Motion's presence and config contexts no
longer wrap every row). The first 8 rows of the page still rise (spec 7.4); animating 5 was not
needed. The 50 ms threshold is unchanged.

**After**: F-T12 alone, `--repeat-each 10 --workers 1`, the first run cold (a fresh server): **10 of
10**, no long task at all while paging; INP 32 to 112 ms (`after/ft12-10.log`). Margin probe at 6x:
3 of 5 runs with a long task, 64, 60 and 50 ms (longest 107 → 64 ms); at 4x none. In a whole-suite
run: see Tests.

### 7. mt9-first-load-js-board (major)

**Reproduced**: `node scripts/qa/first-load-js.mjs` on the before-build: `/[lang]/[airport]/flights`
240,568 B gzip (234.9 KB), round 13 209,572 B (code map), budget (spec 7.3, + 16 KB) 225,956 B:
14.6 KB over.

**Fix**:

- The rows already animate with Web Animations (B4, decision 5), so the board's only Motion element
  was the updates pill. The pill with its motion (`RouteMotion features="animation"`, `AnimatePresence`,
  `m.div`) is now `board-updates-pill.tsx`, loaded with `React.lazy` once the list exists; until it
  arrives, and for good if its chunk fails, `StaticUpdatesPill` shows the same button without motion
  (a failed fetch resolves to it, so the board never throws). The `domAnimation` features follow the
  pill's `RouteMotion` after the browser's first idle moment, as before (after `DOMContentLoaded`, only
  on the board).
- The rows' readiness is the board's own `useBoardMotionReady` (both reduced-motion settings off and
  the browser idle once, 2 s at most, the moment `RouteMotion` used); the explorer provides the row
  entries only then. Board code imports `@/lib/motion/tokens` and `@/lib/motion/use-site-reduced-motion`
  directly (as `card.tsx` and the map do), not the client barrel. `src/lib/motion/**` is untouched.
- The day-list helpers (`selectDayList`, `listChanges`, `headHours`, `hourKey` and the new sort) moved
  from `board-model.ts` to `board-list.ts`. The home, the airport page, My journey and the flight page
  import `board-model.ts` for `datesInRange` and the like, and Turbopack ships the module whole, so they
  carried the board's list code.

**After** (`first-load-js-5.json`): board **222,211 B (217.0 KB)**, round 13 + 12.3 KB, 3,745 B under
the + 16 KB budget: **M-T9 met for the board** (no owner decision needed). Other routes: shop-dine
−1,298 B, flight page −461, My journey −457, home −399, airport overview +66, search +62, the other 43
within −2 to 0 B. Every route stays within its spec 7.3 limit except shop-dine (230,664 B, G2's
part of this finding). First-load CSS unchanged (41,179 B; no new utility). Routes over 170 KB: 38 of
50, as before.

### 8. board-load-shift (minor)

**Reproduced** (`loadshift.cjs`, 3 runs each, motion on and off): at 1440 the header's freshness
group moved 337 → 408 px (en, 0.0052) and 337 → 375 px (ms, 0.0077) when "From 09:30 to the end of the
day" replaced the `w-28` skeleton; 0 at 390 (the header is read out only there).

**Fix**: the placeholder is as wide as the default window line in the page's language: the
skeleton holds the line "From 00:00 to the end of the day" as generated content (`data-reserve` and
`before:content-[attr(data-reserve)]`, invisible, no second copy of the words in the page), with
tabular figures, and the line that replaces it sets its time in tabular figures too, so every time is
the same width. With the window line steady, the freshness line and the actions were the next to
move: "Loading…" became "KUL · Wednesday, 18 November · Updated 09:40" (the context is inserted before
the time) and the Pause placeholder became "Show earlier flights today (23)" and Pause, growing
leftwards from the right edge. Both are now new elements once the boards answer (`key` on the
`Freshness` line and the actions in `flight-board.tsx`): what was on screen is replaced, not slid.

**After**: 0 at 390 and 1440, en and ms, in 12 of 12 runs with and without motion. New test: no
layout shift at load from elements in `main` (390 and 1440, en and ms); it fails on the
before-build at 1440. One shift outside the board was seen: the site header's right-hand group
(`site-header.tsx`, `div.ml-auto.flex.min-w-0`, 1102 → 1190 px) at about 100 to 220 ms in 1 of 12
runs on this build and once on the before-build (0.0003 to 0.0046): the shell's, not G1's (for G3).

### 9. night-first-divider-not-now (minor)

**Reproduced** (`facts.cjs`, clocks 18 November 23:30 and 01:40): at 01:40 KLIA departures opened on
"From 02:00 · 9 flights" (arrivals already "Now · 01:40"); at 23:30 Penang arrivals opened on "From
22:00 · 1 flight" (a 22:55 arrival inside the 45-minute window); Penang at 01:40 "From 06:00".

**Fix** (`nowGroupKey` in the explorer): not searching, the "Now · {time}" divider is the group of
today that holds the current hour; when none does, the first group of today whose hours reach the
board's start (10 minutes back for departures, 45 for arrivals). So the first group of an anchored
list reads "Now" even when its first flight is in a later hour, and as the clock passes a group's
hours the label moves on to the group that holds the start, as before. A list whose first group is a
later day (a quiet night with nothing left today) keeps "Tomorrow · Thursday, 19 November" (F-T16).

**After**: 01:40 KLIA departures "Now · 01:40 · 9 flights" (ms "Kini · 01:40"), Penang arrivals at
23:30 "Now · 23:30 · 1 flight", Penang at 01:40 "Now · 01:40 · 4 flights" (its first flights at
06:45). New test at the suite's night instant (`NIGHT`, `scripts/qa/night-clock.cjs`'s default) and at
01:40, KLIA and Penang, en and ms, both directions: the first divider is "Now · {time}" when its group
is today and "Tomorrow · …" otherwise, never "From HH:00"; both projects; F-T16 passes.

### 10. board-weave-ornament (minor)

`WeaveTexture` is gone from `flight-board.tsx` (and its import); `src/components/art/patterns.tsx` is
unchanged (the design-system showcase uses it). Checked by eye on `/en` (under "Choose an airport for
its full board"), `/en/kul` and `/en/kul/flights` (under "Show tomorrow's departures"): no texture;
the new wide-row test asserts no `.pattern-weave` under the board on `/en` and the board.

### 11. preview-gate-misaligned (minor)

**Reproduced**: `/en` at 1440: "Gate" at x = 993 in 6 rows and 1025 in the 2 rows with a terminal
badge; at 1024, 684 and 716. The home preview lists several airports; rows of single-terminal
airports (`MAIN`) have no badge.

**Fix** (`flight-row.tsx`, TSX only): a `MAIN` row renders an invisible span with the small badge's
box (`h-badge-sm min-w-6 px-1`, border, "T1") before "Gate", marked `data-plate-show="wide"`, so the
existing `board-row` rule shows it only in the wide layout (no CSS change). In the stacked row (gate
group right-aligned) and the narrow one it is `display: none`.

**After**: "Gate" at one x in every row: 1025 (1440) and 716 (1024) on `/en`; the full board
unchanged (983 and 674). F-T1 heights unchanged. New test (wide rows, `/en` and the board at 1024 and
1440).

### 12. codeshare-pill-overflow (minor)

**Reproduced**: "MH 2822 +1" at 1440: the pill at x = 470 to 497, the flight cell ending at 493, the
destination at 503 (a 6 px gap, 12 px elsewhere); the same at 1024; 9 such rows in the day.

**Fix** (`flight-row.tsx`): the spec's "+N" pill stays after the number, 12 px text; the gap between
number and pill 6 → 4 px and the pill's padding 6 → 4 px a side. No column change.

**After**: the pill ends 2 px inside the cell, 12 px before the destination, in all 9 rows at 1440 and
1024 (asserted in the wide-row test: inside the cell, at least 9.5 px of room).

### 13. malay-board-search-placeholder (minor)

**Reproduced**: the visible placeholder "Penerbangan atau bandar" is 204 px; the field leaves 143 px
at 360 and 173 px at 390 (beside "Lebih awal"), so it was cut at both. English "Flight, airline or
city" (153 px) fits at 360 and 390 (cut at 320 in both languages, before and after; not in the item).

**Fix** (`flights.ts`): Malay `searchPlaceholderShort` "Kod atau bandar" (129 px: a flight or airport
code, or a city; draft Malay, like the rest, for the native editor). The suggested "Penerbangan,
bandar" is 170 px and would be cut at 360. English unchanged. The field's accessible name is
unchanged ("Cari dalam papan ini" / "Search this board"); the placeholder was never part of it (it is
an `aria-hidden` span over an input whose placeholder is a space).

**After**: fits at 360 and 390 (new test, en and ms).

## Files

| File | Change |
|---|---|
| `src/components/flights/flight-board-explorer.tsx` | Frozen hours (`BoardList.hours`), groups from them (`rowGroups`, `listGroups`, `groupFlights`, totals, first group of a day), the "Now" rule, the pending-rows block in `listEnd`, three-a-frame chunks for rising rows, the two-layer footer line, the window line's placeholder and tabular time, no `RouteMotion` wrapper, `useBoardMotionReady` |
| `src/components/flights/board-list.ts` (new) | The day list from `board-model.ts`, plus `appliedTime`, `sortByAppliedTime`, `hourKey` by the time that applies, `hourKeyAtOrAfter`, `instantHourKey`, `listChanges` counting moves once, `HEAD_ROWS` 5 |
| `src/components/flights/board-model.ts` | The day list moved out (above) |
| `src/components/flights/board-motion.tsx` | No Motion components: `useBoardMotionReady`, rows read entries only, `UpdatesPill` = `Suspense` + lazy chunk + `StaticUpdatesPill`, `UpdatesPillButton`, `PILL_FRAME` |
| `src/components/flights/board-updates-pill.tsx` (new) | The pill's motion: `RouteMotion`, `AnimatePresence`, `m.div` (unchanged look and timing) |
| `src/components/flights/flight-board.tsx` | No weave; the freshness line and the actions keyed on the first answer |
| `src/components/flights/flight-row.tsx` | `.br-aw` only beside a logo plate; the badge slot for `MAIN` rows; the codeshare pill's gap and padding |
| `src/components/flights/flight-status-pill.tsx` | `data-status-label` on the status word |
| `src/lib/i18n/features/flights.ts` | Malay `searchPlaceholderShort` |
| `src/components/flights/board-model.test.ts` | Imports from `board-list`; order by the time that applies, `hourKey`, `listChanges` moves, `hourKeyAtOrAfter`, five-row head |
| `e2e/round14-board.spec.ts` | New "polish X1" block (10 tests, below); F-T11 reads the visible footer line |
| `e2e/pages-round11.spec.ts` | Writes the labels into `data-status-label` and asserts it wrote |

## Tests

| Check | Result |
|---|---|
| `npx tsc --noEmit`, `npx eslint` | 0 errors, 0 problems |
| `npx vitest run` | **70 files, 1,064 tests pass** (F2: 1,061) |
| `round14-board`, `pages-round11`, `flights`, `flight-round5`, both projects, 2 workers, final build (`after/specs-2.log`) | **172 passed, 0 failed**, 30 skipped (the projects' own skips and the new desktop-only tests on the phone project) |
| The other specs that read the board or the rows, both projects, 2 workers (`after/specs-wide.log`): `access-round6`, `handoffs`, `layout-round4`, `platform`, `round14-alert`, `round14-logos`, `round14-motion`, `round14-proportion`, `round14-type`, `screens-round13`, `shell`, `smoke`, `speed-round5`, `trust`, `verify-round6`, `verify-round7` | 230 passed, 0 failed, 1 skipped when the run was stopped (it covered `access-round6` to part of `round14-proportion`); the whole suite below covers all of them |
| F-T12 alone, `--repeat-each 10 --workers 1`, first run cold | **10 of 10** |
| Whole suite, both projects, 3 workers, final build (`after/whole.log`, 37.2 min) | **1,357 passed** (desktop 741, phone 616), **2 failed**, 173 skipped (the projects' own). Both failures are `services-redesign2.spec.ts:46` ("no outlet or lounge photograph is invented", desktop and phone): `/en/kul/shop-dine` has a PNG mark (`arabica…png`, F1's thumbnail path) where the test expects an SVG. It fails the same way on the before-build (`base/services-check.log`); not the board's (shops, G2). F-T12 ran inside the suite: no long task while paging, INP 24 and 40 ms |
| New tests on the before-build (`base/x1-tests-on-base.log`) | 8 of 10 fail, as they should: F-T7 hover (0.0367 at en 390), the order (6 rows back in en d), the repeats (13 rows), "Show 30 more" at 1680 (0.0126), the night divider ("From 22:00"), the load at 1440 (0.0052), the gate x (684/716), the Malay placeholder (204 > 143). The two that pass there: "Show 30 more" at 1920 (0.0094, just under 0.01) and the load at 390 (already 0) |

New tests (`round14-board.spec.ts`, "polish X1: the board"): F-T7 pointer hold (desktop; en, ms; 390,
768, 1440); the list's order as built and after two refreshes (both projects); no repeated text at
1440 (desktop); "Show 30 more" at 1920 × 1080 and 1680 × 1050 (desktop); the night divider at 23:30 and
01:40 (both projects); no layout shift at load at 390 and 1440 (desktop, sizes set per test); wide
rows: the gate column, the codeshare pill and no weave at 1024 and 1440 (desktop); the Malay
placeholder at 360 and 390 (desktop). Tabs opened inside one test get their own client address
(`ownClientAddress` with a block per tab), so their feed requests stay clear of the rate limits.

## Decisions for the owner

1. **The board is sorted by the time that applies** (spec 5.6 Revised; replaces B3 decision 1). A
   delayed flight sits where its new time puts it when the list is built; a delay that arrives
   later keeps the row in place (and under its divider) and counts towards "{n} updates", so the
   pill now appears for a delay that would move a row, not only for departures and flights passing
   the start.
2. **The first divider holds at least five flights** (`HEAD_ROWS` 4 → 5, B3 decision 3's rule).
   Sorted by the time that applies, the 09:00 and 10:00 hours hold four flights at 09:40 (two of the
   seven scheduled then are delayed past 11:00), and a divider before the fifth row put it below the
   900 px desktop fold (the round-6 five-row test failed: 934 px). Now "Now · 09:40 · 13 flights"
   covers 09:00 to 11:59; the fifth row ends at 898 px, and the phone keeps its four rows.
3. **"Now · {time}" can sit over later flights.** At 01:40 at Penang the first group, 06:00, reads
   "Now · 01:40 · 4 flights" (spec 5.5: the first group's divider reads "Now"). The alternative is
   "Now · 01:40" only when the current hour has flights, as before.
4. **`RouteMotion` wraps the updates pill only, in a chunk of its own** (M-T9). Spec 7.4's tech
   column for the board (`m.li` + `AnimatePresence`, `domAnimation`) had already become Web
   Animations for the rows (B4); the pill keeps `AnimatePresence` and `m.div`, and the `domAnimation`
   chunk still loads after hydration, but only with the pill's chunk. The lead's decision of 17:30
   ("keep `RouteMotion` on the board") is kept in that sense. If the pill's chunk cannot be fetched,
   the pill appears without motion.
5. **The footer line keeps room for the hold sentence.** It is always as tall as "Updates wait while
   you are on a flight row." plus the line: one line (20 px) more than the bare line where the
   sentence adds a line (en at 390 and 768 px, ms at 390 and 1440 px). The other option, the sentence in the floating pill or the sticky
   divider, would move the WCAG 2.2.2 explanation away from the board's status line.
6. **Rows of single-terminal airports keep an empty badge-wide slot before "Gate" in wide rows**, on
   their own boards too (Penang: "Gate" starts 32 px into its 7rem column, at the same x as on the
   KLIA board), so mixed lists line up.
   A cleaner hook than `data-plate-show="wide"` (a `br-*` class in the `board-row` utility) is a
   `globals.css` change for the next round (G3's file).
7. **Malay search placeholder "Kod atau bandar"** (code or city), draft for the native editor; the
   suggested "Penerbangan, bandar" does not fit at 360 px.
8. **While a page is drawn, the space of the rows still to come is blank board surface** (at most
   about 450 ms, below the eight rising rows), instead of the button and footer jumping down at
   +525 ms. On the windows measured that space is below the fold.

## Unfinished

- None of the thirteen items. Outside G1's scope, for the next round: `services-redesign2.spec.ts:46`
  fails on the before-build and after (a PNG shop mark against the test's SVG rule; G2), and the site
  header's intermittent early load shift (item 8; the shell, G3). A `br-*` hook in the `board-row`
  utility for the badge slot would replace the borrowed `data-plate-show="wide"` (decision 6;
  `globals.css`, G3).
