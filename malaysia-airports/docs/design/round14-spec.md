# Round 14: design and build spec

Date: 8 December 2026. Author: lead designer, round 14. Status: ready for build after the
adversarial review of 8 December 2026 (paragraphs and table rows that review changed start with
"Revised:"; where a revised rule and an older sentence disagree, the revised rule wins).
Readers: the engineers of Stream A and Stream B (section 9), then the independent reviewers
(section 10 is what they check).

Before writing code, both streams read the guides in `node_modules/next/dist/docs/` that their step
touches (`AGENTS.md`: this Next.js 16.4.6 differs from older versions) and
`docs/engineering/next16-notes.md`.

This spec answers the owner's five requests for round 14, in their words:

1. "Make all typefaces similar to what Apple.com uses"
2. "Put an alert strip at the top so that anything critical is informed"
3. "You can refer to uniqlo website, every single box is in proportion, at the moment, some boxes
   are a bit taller, some shorter because of the different letters length? Can also see hamad
   airport. Also they put the airlines logo for ease of viewing immediately. Also, can design as a
   seamless scroll downwards on all available flights"
4. "Perhaps shops can be listed similar to how premium outlets are doing it?"
5. "Install motion and use it to make the web more visually stunning motion wise"

It also closes an earlier complaint: short gold dashes before labels and gold bars on the left
edge of boxes "make it look Claude generated". The site still has gold dashes before eyebrows and a
gold diamond in the concept banner.

**Inputs.** Reference studies of apple.com, Uniqlo, Hamad and Premium Outlets; the round-14 code map
(measured card heights, board rows, budgets); the logo study (Wikimedia Commons marks for airlines
and shops); `AGENTS.md`, `docs/engineering/next16-notes.md`, `docs/design/direction.md` and
`docs/design/design-system.md` (version 2.2).

**What the reference studies could and could not see.** apple.com, uniqlo.com and both Premium
Outlets sites could not be fetched (the hosts are outside this session's network allowlist). Hamad's
departures page was read, but its flight rows load in the browser and were not captured. So:

- Apple: the font licence on developer.apple.com/fonts was read (section 2.1). Apple's type sizes,
  tracking and motion are **not** observed; where this spec uses similar values they come from Inter's
  own guidance and our measurements, not from Apple's CSS.
- Uniqlo and Premium Outlets: nothing was observed. Section 4 and section 6 use them only as the owner
  described them ("every single box is in proportion"; shops "listed similar to how premium outlets
  are doing it"): an equal-box grid and a logo-tile store directory. No layout, wording or asset of
  either site is reproduced.
- Hamad: observed column set (flight, airline, destination, time, gate, status), a stated time zone,
  a search field with example queries, a departures/arrivals toggle and a plain empty state.

Requirement IDs (`T-`, `A-`, `P-`, `F-`, `S-`, `M-`, `L-`) are used by the build plan and the acceptance
tests. "Must" is binding; "should" may be dropped with a written reason in the fix log.

---

## 0. Decisions at a glance

| Area | Decision |
|---|---|
| Type | One family. `-apple-system, BlinkMacSystemFont` first (Apple devices render SF Pro from the system; we ship no SF file), then self-hosted **Inter** (OFL 1.1) for every other platform. Fraunces, Hanken Grotesk and Geist Mono are retired. Times, gates and codes use tabular figures of the same family. |
| Type scale | Apple-like: semibold 600 headings with tight tracking, 17 px body, 14 px secondary, 12 px caption; 10 named steps, at most 8 on any page. |
| Ornaments | Every short gold dash, gold diamond, left-edge gold bar, gold "after" underline and gold hairline rule is removed. Nothing replaces them except space and type weight. |
| Alert strip | Revised: server-rendered strip above the concept banner, for `critical` notices only, red-tinted, "Details ›" to `/notices#id`. The alert text is never clamped (it is safety information; authored ≤ 110 characters, so it is one line on desktop and the demo text at most two on a 390 px phone). Not dismissible. One demonstration alert, labelled as such, shows the owner what it looks like; it is switched by the build variable `MA_DEMO_ALERT` and appears on the notices page as a separate example, never in the notice list or its counts. |
| Proportion | Revised: every card in a listed grid is the same size: reserved content slots (line counts in `lh` units), optional fields keep their slot, `grid-auto-rows: 1fr`, fixed media ratios. Only listing-data names with a full-text target are clamped; authored copy and essential values (times, gates, prices, phone numbers, e-mail addresses, figures) are never clamped, so the row grows and its neighbours grow with it. |
| Board | Revised: one DOM row per flight (no duplicate table and card copies). Fixed row heights: 64 px wide, 92 px stacked (phones). Airline mark in a fixed white plate at the start of the row. The whole day in time order, rendered 30 rows at a time as the reader nears the end (never while the end of the list is already in view), sticky hour dividers, "Show more" button always present, tomorrow only on request (except on a quiet night) so the footer is reachable. Row order and membership are frozen between the reader's own actions. |
| Shops | Premium-Outlets-style directory: uniform 3:2 logo tiles, A–Z jump bar, A–Z groups by default, kind/terminal/zone/category/open-now filters, search. Shops and dining share it; lounges use the same tile. |
| Motion | Revised: `motion@14.14.0`, pinned, imported only inside `src/lib/motion/**`. A 4 KB scroll reveal (`motion/react-mini`) site-wide for content wholly below the fold at hydration; `LazyMotion` + `m` with features loaded after hydration only on the board and the directory. Nothing that was in view at first paint is ever hidden. Both reduced-motion settings make everything static, scroll-driven CSS included. |
| Logos | Revised: 18 of 21 airlines and 35 shop brands from Wikimedia Commons (PD-textlogo or PD-shape only: public domain under United States law, trademarks everywhere), trimmed and optimised, imported statically so Next.js serves them with an immutable cache, with a manifest and a credits section in both languages. Airlines in full colour on a white plate; shop marks in one ink. Typographic tiles for the rest. |

---

## 1. Goals and non-goals

### 1.1 Goals

1. The site reads like an Apple product page: one clean sans family, big semibold headings, calm
   17 px body text, no ornaments.
2. A critical disruption is visible at the top of every page in the first paint.
3. Every box in a grid or list is the same size as its neighbours, whatever the length of its words
   and in both languages.
4. The flights board shows airline logos and scrolls through the whole day without paging clicks.
5. Shops and restaurants read like a store directory: logos first, A–Z, quick filters.
6. Motion makes the site feel finished (content settles into place as you scroll, lists glide when
   filtered) without costing speed, stability or accessibility.

### 1.2 Must keep (non-negotiable)

- **The concept banner and every honesty label.** The strip text stays exactly
  "Concept prototype, not an official Malaysia Airports website" / "Concept prototype, not official"
  (Malay: "Prototaip konsep, bukan laman web rasmi Malaysia Airports" / "Prototaip konsep, bukan
  rasmi"), linking to `/about-this-prototype`. Demonstration data stays labelled on every view that
  shows it, including every scrolled view of the board (content-integrity-01). Provenance tags stay.
- Revised: **honesty labels do not shrink.** The new 12 px caption floor (section 2.4) would make the
  concept banner's text smaller than today's 13 px. The banner text is set in `type-body-sm`
  (14 px, weight 500) instead; the banner keeps its 32 px minimum height. Demonstration and
  provenance tags keep at least `type-caption` (12 px) at weight 600 and their current contrast.
- **English and Malay** for every new string, with the same keys in both (TypeScript enforces it).
  Malay copy is marked as a draft pending a native editor, as elsewhere.
- **Accessibility at least as good as round 13**: WCAG 2.2 AA, axe 0 violations on the listed pages,
  keyboard, screen reader, 125 % text setting and 200 % zoom, reduced motion (system and site
  setting), high contrast, forced colours, dark theme.
- **Performance at least as good as round 13**, within the budgets in section 7.3 and section 10:
  first-load JavaScript, CLS ≤ 0.01 on the CLS-tested pages, no new LCP delay, no layout shift from
  fonts, alerts, logos or motion.
- **The static-shell rules** in `docs/engineering/next16-notes.md`: no clock, random values,
  `cookies()` or `headers()` in server render; locale through context; `next/font/local` from one
  file; CSP as static headers.

### 1.3 Non-goals

- No recreation of any reference site's identity: no Apple, Uniqlo, Hamad or Premium Outlets layout,
  wording, imagery, colour palette or asset. SF Pro files are never downloaded, committed or served.
- No new colour palette. Midnight, gold (as a button and photo accent only), the status tones and
  focus orchid stay. The owner asked about typefaces, not colour.
- No new flight data source, no real alerts feed, no CMS. Alerts come from the typed content modules.
- No page transitions between routes (still excluded, design-system 7.6).
- No new detail pages for the 206 listing places that have none (section 6.7).

---

## 2. Typography (Stream A)

### 2.1 What the licences allow

- **SF Pro.** The licence on developer.apple.com/fonts (read for the reference study on 8 December
  2026) allows the fonts "SOLELY FOR CREATING MOCK-UPS OF USER INTERFACES" for Apple platforms, says
  "You may not embed the Apple Font in any software programs or other products", and forbids using it
  to display "website content". So we may not self-host, embed or serve SF Pro. Naming the system font
  in CSS (`-apple-system`, `BlinkMacSystemFont`) distributes nothing: an Apple device draws text with
  the font it already has. This is our reading, not legal advice.
- **Inter.** SIL Open Font License 1.1 (checked in the `LICENSE` and `metadata.json` of
  `@fontsource-variable/inter@5.3.1`, the Google Fonts build of Inter, "Copyright 2016 The Inter
  Project Authors"). The licence declares no Reserved Font Name, so a subset may keep the name.
  Self-hosting, subsetting and bundling with the site are allowed; the licence text must travel with
  the font (`src/fonts/OFL-Inter.txt`) and the credits page names it (section 8).

### 2.2 Family and stack (T-1)

```css
/* globals.css @theme inline (Stream A) */
--font-sans: -apple-system, BlinkMacSystemFont, var(--font-inter), 'Segoe UI', Roboto,
             'Helvetica Neue', Arial, sans-serif;
--font-heading: var(--font-sans);
```

- Apple devices (Safari, and Chrome on macOS through `BlinkMacSystemFont`) render **SF Pro**, which
  switches between its Text and Display designs by size on its own.
- Every other platform renders **Inter**, the open design closest to SF. `system-ui` is deliberately
  **not** in the stack before Inter: it would give Windows Segoe UI and Android Roboto instead.
- One family for everything: headings, interface, body, data. `--font-serif`, `--font-display` and
  the Geist Mono token are removed at the end of the round (T-9).
- `font-synthesis-weight: none`, `-webkit-font-smoothing: antialiased`, `text-wrap: balance` on
  headings and `pretty` on paragraphs stay.

### 2.3 Font file and loading (T-2)

| Item | Value |
|---|---|
| Source | `inter-latin-wght-normal.woff2` from `@fontsource-variable/inter@5.3.1` (fetch with `npm pack` into a scratch folder; do **not** add the package as a dependency) |
| Axes | `wght` 100–900 only. The `opsz` file is not shipped (see below) |
| Subset | fontTools 4.68 `pyftsubset`, code points = the union of the current Hanken file's cmap (222 code points) and every non-ASCII character used in `src/content/**` and `src/lib/i18n/**`; layout features `kern, liga, calt, tnum, ccmp, locl, mark, mkmk`. Revised: `--name-IDs='*'` (keep the whole `name` table). pyftsubset's default keeps only name IDs 0–6, which drops the licence description and URL (IDs 13 and 14); OFL 1.1 condition 2 lets the notice travel in the font's metadata only if it is kept there |
| Size | Revised: **43,124 bytes** measured for the 222-code-point subset, but with a slightly different feature list (`kern, liga, calt, tnum, case, ccmp, locl, mark, mkmk, ss02, cv11`; `fontsub/measure.py` in the designer's scratch folder). Hanken today: 34,704; Inter `opsz`+`wght` with the same subset: 65,600. The final file is re-measured in A1 and its size recorded; the budget in 7.3 allows ± 2 KB |
| File | `src/fonts/inter-latin-wght-normal.woff2`, plus `src/fonts/inter-coverage.json` (the code points kept, written by the subset script) and `src/fonts/OFL-Inter.txt` |
| `next/font/local` | `weight: '100 900'`, `style: 'normal'`, `display: 'optional'`, `preload: true`, `variable: '--font-inter'`, `adjustFontFallback: 'Arial'`, `fallback: ['Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif']` |
| Deleted | `fraunces-latin-opsz-normal.woff2`, `fraunces-latin-opsz-italic.woff2`, `hanken-grotesk-latin-wght-normal.woff2`, both `geist-mono-*.woff2` (221 KB of font files leave the repo) |

Why these choices:

- **No layout shift.** Inter keeps Hanken's rule: preloaded and `display: optional`, so a late face is
  never swapped in after first paint; it is used from the next view. The metric-adjusted Arial
  fallback holds the line breaks meanwhile. On Apple devices SF is available at once, so nothing swaps.
- **Preload on every platform.** Lighthouse, the CLS tests and most phones in Malaysia are Chromium on
  Android, where Inter must be ready for the first view. The cost is 43 KB that Apple devices fetch
  and never use, about 8 KB more than Hanken costs today. A platform-sniffing preload is possible
  (decision D-9) but not in scope.
- **No `opsz`.** Inter's optical-size axis would add 22.5 KB to a preloaded file for a refinement only
  visible at display sizes. Display headings get their tighter look from tracking instead
  (section 2.4), which is how Inter's author recommends using the text design at large sizes.
- **Coverage test.** `src/fonts/coverage.test.ts` (new) fails if any character in the content or the
  dictionaries is missing from `inter-coverage.json` (an allowlist covers characters we accept from the
  fallback, such as emoji).
- Revised: **Licence check.** The subset script (`scripts/fonts/subset-inter.py`, Stream A, kept in
  the repo so the cut can be repeated) re-opens its output, fails unless name IDs 0 (copyright),
  13 (licence) and 14 (licence URL) are present, and copies those three strings into
  `inter-coverage.json`; `coverage.test.ts` checks they are there and mention the SIL Open Font
  License.
- Revised: **Mono token.** When `--font-mono` is pointed at the sans stack (2.7), the same block sets
  `--font-mono--font-feature-settings: 'tnum' 1, 'lnum' 1` (Tailwind 4 applies a font token's
  `--…--font-feature-settings` sub-property with the `font-mono` utility), so the 164 `font-mono`
  uses keep aligned figures before they are removed.

### 2.4 The scale (T-3)

Sizes in px at the default 16 px root (all values are written in `rem` in CSS). "Phone → desktop" is a
`clamp()` between 390 and 1440 px; the round-13 cap `min(…, 10.5cqi)` stays on display sizes.
Tracking follows Inter's published dynamic-metrics curve (tracking = −0.0223 + 0.185·e^(−0.1745·size)
em, rounded; check the constants against Inter's documentation before freezing). The same values are
used for SF; see risk D-8.

| Utility (name kept) | Phone → desktop | Line height | Tracking | Weight | Old value (for reference) |
|---|---|---|---|---|---|
| `type-display-2xl` | 44 → 80 | 1.05 | −0.025em | 600 | 44–88, 0.98, −0.042em, 650 |
| `type-display-xl` | 40 → 64 | 1.06 | −0.024em | 600 | 38–72, 1.0, −0.038em, 650 |
| `type-display-lg` | 34 → 48 | 1.08 | −0.022em | 600 | 32–56, 1.04, −0.032em, 650 |
| `type-display-md` | 28 → 40 | 1.1 | −0.021em | 600 | 26–40, 1.08, −0.026em, 650 |
| `type-display-sm` | 24 (fixed) | 1.17 | −0.019em | 600 | 22–28, 1.15, −0.02em, 650 |
| `type-title-lg` | 21 | 1.24 | −0.017em | 600 | 22, 1.25, 650 |
| `type-title-md` | 19 | 1.26 | −0.015em | 600 | 18, 1.3, 650 |
| `type-title-sm` | 17 | 1.29 | −0.012em | 600 | 16, 1.35, 650 |
| `type-lead` | 19 → 21 | 1.4 | −0.016em | 400 | 18–21, 1.5 |
| `type-body-lg` | 19 | 1.47 | −0.015em | 400 | 18, 1.6 |
| `type-body` | 17 | 1.47 | −0.012em | 400 | 16, 1.55 |
| `type-body-sm` | 14 | 1.43 | −0.006em | 400 | 14, 1.5 |
| `type-caption` | 12 | 1.33 | 0 | 400 | 13, 1.4 |
| `type-eyebrow` | 14 | 1.43 | −0.006em | 600, sentence case | 13, 600 |
| `type-overline` | retired → `type-eyebrow` | | | | 12, +0.16em, capitals |
| `type-serif-xl / lg / md` | retired → `type-display-xl / md / sm` | | | | Fraunces |
| `type-data-xl` | 24 | 1.17 | −0.019em | 600, tabular | 24, mono |
| `type-data-lg` | 19 | 1.26 | −0.015em | 600, tabular | 20, mono |
| `type-data-md` | 14 | 1.43 | −0.006em | 500, tabular | 14, mono |
| `type-data-sm` | 14 | 1.29 | −0.006em | 500, tabular | 13, mono |
| `type-data-xs` | 12 | 1.33 | 0 | 600, tabular, sentence case | 13, mono, capitals +0.06em |

- Distinct sizes in the whole system: 12, 14, 17, 19, 21, 24 and four display ranges. The A-14 rule
  (at most 8 sizes on any page, `scripts/qa/type-sizes.mjs`, `access-round6.spec.ts:245`,
  `ask-round6.spec.ts:386`, `flight-round5.spec.ts:239`) must still pass on every sitemap page.
- `type-data-*` keeps its names so Stream B and the 76 files that use it need no rename; it now sets
  `font-family: var(--font-sans); font-variant-numeric: tabular-nums lining-nums`.
- Body text moves from 16 to 17 px (Apple's reading size). It stays at least 16 px on phones.
- `body` in `@layer base`: `font-size: 1.0625rem; line-height: 1.47; letter-spacing: -0.012em`.
- No text is set below 12 px anywhere (`type-caption` is the floor).
- Tracking is held in custom properties (`--tracking-body`, `--tracking-display`, …) so one block can
  adjust it for SF if the device check in D-8 finds it too tight.

### 2.5 Colour, eyebrows, links and buttons (T-4)

- **Text colours** stay: `ink`, `ink-2`, `ink-3` (navy-black, never pure black), white and
  `on-midnight-dim` on midnight.
- Revised: **No gold labels.** Eyebrows, overlines, headings and the footer's column titles are
  never gold (today 27 eyebrows use `text-gold-ink` or `text-gold-bright`, including
  `site-footer.tsx:15` and `:110`, `page-header.tsx:56`, `panels.tsx:32`, `service-frame.tsx:157`,
  `brand-statement.tsx:13`, `offline-status.tsx:41`, and `flights/journey-empty.tsx:78`, which is
  Stream B's file; find the rest with the T-9 guard). Gold stays where it
  marks a thing, not a label: the gold button, the gold-soft badges and chips (`ui/badge.tsx`,
  `ui/chip.tsx`, the unpublished-section chips) with `gold-ink` text, the airport code pills, the
  count badges on the header and phone bar, and the journey timeline's current step.
- **Eyebrows**: `type-eyebrow` (14 px, 600, sentence case) in `ink-2`; on midnight and media,
  `on-midnight-dim`. No rule, dash or icon before them. At most one per section heading group; the
  heading carries the section, so most eyebrows can go (A owns the edit; see the page list in 2.6).
- **Action links** ("Details", "See all flights", "Show on floor plan"): the `link-action` utility
  changes to: colour `primary-ink` (light #1f3080, dark #b4c2ff), weight 500, **no underline at
  rest**, underline on hover and focus, a trailing `chevron-right` icon at 0.8em that moves 2 px right
  on hover (`motion-ok`). The gold underline goes.
- **Links inside paragraphs** keep a 1 px underline at rest (WCAG 1.4.1), offset 0.2em, in
  `primary-ink`.
- **Buttons**: pills as today; label weight 500 (was 600), 17 px at `md` (44 px tall), 14 px at `sm`
  (36 px, 44 px on touch). No capitals. Primary midnight, gold as the one premium accent per view,
  secondary frosted, quiet text buttons: unchanged.
- **Numbers and codes** (times, gates, flight numbers, IATA codes, amounts): same family, 600 or 500,
  `tabular-nums`. IATA codes keep their existing `AirportCode` component, now in the sans family.

### 2.6 Ornaments removed (T-5)

Nothing decorative replaces them: the label or heading stands alone, separated by space.

| Ornament | Where (from the code map) | Replacement |
|---|---|---|
| Short gold dash `h-px w-5/7/8` before eyebrows | `airport/airport-header.tsx:100`, `common/section-heading.tsx:39` (`reveal-rule`), `common/page-header.tsx:57`, `shell/panels.tsx:33`, `shell/airport-switcher-dialog.tsx:245`, `facilities/service-frame.tsx:158`, `home/home-sections.tsx:145` (`draw-in`), `guides/page-hero.tsx:61` (`draw-in`), `coming-soon/section-hub.tsx:150, 172, 308`, `coming-soon/coming-soon-page.tsx:163, 221`, `corporate/brand-statement.tsx:14`, `design-system/parts.tsx:21`, `app/[lang]/design-system/page.tsx:63` | None. Eyebrow 8 px above the heading |
| Gold `after:` underline (`after:h-0.5 after:w-8 after:bg-gold`) | `corporate/fact-list.tsx:46`, `app/[lang]/about-this-prototype/page.tsx:158` | None. The figure is `type-display-sm` |
| Gold diamond (`size-1.5 rotate-45 bg-gold-bright`) | Concept banner `shell/site-header.tsx:70`; footer statement `shell/site-footer.tsx:55` | Banner: a trailing `chevron-right` icon (xs, `aria-hidden`) after the unchanged text, the Apple "›" link cue. Footer: none |
| Left-edge gold bar | `corporate/corporate-nav.tsx:60` (current item), `guides/reading-layout.tsx:38` (`border-l-2 hover:border-gold`) | Current item: `bg-fill` pill, `text-ink`, weight 600, `aria-current` (the system's selected state). Reading layout: no border; hover changes `ink-2` to `ink` |
| Full-width gold hairline (`rule-gold`, globals.css:1476) | `site-footer.tsx:42`, `home-sections.tsx:362`, `section-hub.tsx:300`, `coming-soon-page.tsx:208`, `guides/page-hero.tsx:131`, `platform/not-found-content.tsx:45`, `ui/separator.tsx:18` | Neutral `border-line` hairline where a boundary is needed (footer: white at 12 %), otherwise space. The `rule-gold` utility is deleted |
| Gold draw animations `reveal-rule`, `draw-in` | Their CSS in globals.css | Deleted with the rules they drew |
| Revised: short gold underline under the current item (`after:h-0.5 after:bg-gold-ink` / `after:bg-gold`) | `shell/primary-nav.tsx:49` (header navigation), `corporate/corporate-nav.tsx:79` (corporate tabs) | It marks the current page, so it is replaced, not dropped: a 2 px `ink` underline (`after:bg-ink`; `CanvasText` in forced colours) plus `aria-current` as today. Without this row the T-9 guard (`after:bg-gold`) fails on two files the table did not list |
| Revised: gold hairlines not drawn with `rule-gold` | `corporate/corporate-nav.tsx:33` (`h-px bg-gold/60`), `ui/section.tsx:14` (ivory sections: `border-t border-gold/35`) | `border-line` / `bg-line` |
| Revised: gold dot bullets (`size-1.5 rounded-pill bg-gold`) | `platform/offline-page.tsx:87` | A plain list (`list-disc` in `ink-3`) |
| Revised: gold hover underline on footer links (`hover:decoration-gold-bright`) | `shell/site-footer.tsx:10` | `hover:decoration-current` |
| Revised: kept on purpose (not ornaments) | The journey timeline's current-step rail and ring (`flights/journey-timeline.tsx:274–296`, a state), the guide hero's gold ring art (`guides/page-hero.tsx:72`, an illustration), gold-soft badges and chips, the gold button | Unchanged; the guard does not match them |

### 2.7 Retiring Fraunces and Geist Mono (T-6 to T-9)

- **Fraunces** call sites: the 404's Malay line (`platform/not-found-content.tsx:42`) → `type-display-sm`;
  the brand quote (`corporate/brand-statement.tsx:19`) → `type-display-md`, weight 600; the
  design-system page (`design-system/foundations.tsx:229, 255`) → the new scale specimen; outlet and
  lounge monograms (`commerce/category-art.tsx:72`, Stream B) → the typographic tile of section 6.3.
- **Geist Mono**: Stream A first points `--font-mono` at the sans stack with tabular figures (one-line
  change; all 164 uses switch at once), then removes `font-mono` from its own files. Stream B removes
  it from its files. After the merge Stream A deletes the token.
- **Guard (T-9)**: `src/design-guards.test.ts` (new, Stream A) fails on any `font-mono`, `font-serif`,
  `font-display`, `type-serif-`, `type-overline`, `rule-gold`, `reveal-rule`, `draw-in`, `rotate-45` with
  `bg-gold`, `h-px w-[5-8]` with `bg-gold`, or `after:bg-gold` under `src/`. It is enabled in the
  integration step.
- Revised: the guard also fails on `type-eyebrow` in the same class string as `text-gold`,
  `border-gold/` on a section boundary (`border-t border-gold`, `border-b border-gold`), `border-l-*`
  with `gold`, `h-px bg-gold` and `decoration-gold`. Each pattern is a regular expression over class
  strings in `src/**/*.{ts,tsx}`; the test prints file and line for every hit.

---

## 3. Alert strip (Stream A)

### 3.1 What counts as critical (A-1)

A notice is `critical` when it changes what a traveller must do **now or within 24 hours** to reach,
use or leave an airport safely:

- an airport or terminal closed, evacuated or not accepting passengers;
- all or most departures suspended or held (weather, haze, runway closure, airspace closure);
- a security or public-health instruction that applies at the airport now;
- the only access link to a terminal stopped (for example KLIA Ekspres and road access both cut);
- a systems failure that stops check-in across airlines.

Not critical: a single train line with a replacement (that is `advisory`, like the AeroTrain notice),
fare changes, works with a walk-around, lounge or shop closures. Only `critical` notices reach the
strip. `warning`, `advisory` and `info` stay on the airport page, the notices page and the home hero
strip, as today.

Revised: the first draft's last exclusion ("anything ending more than 24 hours before it starts")
did not parse. What it was reaching for is timing, and on a site built once per deploy timing cannot
be left to the clock: severity is set when the notice is written. A planned disruption that will be
critical when it happens (a terminal closure on Saturday) may be published as `critical` in advance;
the strip then shows it from the deploy onward with its period in words ("From Sat 13 Dec, 06:00",
3.2), so nobody reads it as happening now.

### 3.2 Data model (A-2)

Extend `NoticeSchema` (`src/content/types.ts:607`) and keep the existing fields (`airport?`,
`terminal?`, `severity`, `title`, `body`, `validFrom?`, `validTo?`, `appliesFrom?`, `provenance`,
`asOf?`, `asOfNote?`, `sources`). Scope stays as today: no `airport` = network; `airport` = that
airport; `airport` + `terminal` = that terminal.

```ts
/** One line for the alert strip, both languages, at most 110 characters each. Required when critical. */
stripText: LocalizedTextSchema.optional(),
/** When the notice was last changed (shown as "Updated 14:05" on the notices page). Required when critical and not demo. */
updatedAt: IsoDateTimeSchema.optional(),
```

A `superRefine` enforces: `severity === 'critical'` ⇒ `stripText` in both languages (≤ 110 characters
each) and, unless `provenance === 'demo'`, `updatedAt` and at least one source.

A real critical notice is an ordinary notice: it also appears on the notices page, the airport page,
the home hero strip (unless de-duplicated, 3.5), and in what the concierge and search read, as every
notice does today.

New pure helper in `src/content/notices.ts`:

```ts
/** Critical notices for the strip, as known at `buildTime` (epoch ms, from MA_BUILD_TIME):
 *  every critical notice that had not ended by then, whenever it starts.
 *  NaN (time unknown: unit tests, a build without the variable) keeps them all, as liveAtBuild does.
 *  Sorted most recent `updatedAt` first, then `sortNotices`. */
export function stripAlerts(notices: readonly Notice[], buildTime: number): Notice[]
```

Revised: the first draft kept only notices "started or starting within 24 h" of the build. The HTML
is built once per deploy, so a critical notice scheduled to start two days after a deploy (a planned
terminal closure) would never have reached the strip until someone rebuilt. Now every critical
notice that has not ended at build time is in the strip, and the strip states its period in fixed
words that need no clock: "From Sat 13 Dec, 06:00" / "Dari Sab 13 Dis, 06:00" when it has a
`validFrom`, "Until 18:00" / "Hingga 18:00" when it has only a `validTo`, both when it has both,
always in the airport's time zone (network notices: `Asia/Kuala_Lumpur`) with the zone shown once
("Malaysia time" / "waktu Malaysia") through the existing `formatDate` / `formatTime` /
`timezoneLabel` helpers. The helper takes a number, so nothing constructs a `Date` in render.

Unit tests (`notices.test.ts`): severity filter, ended before the build, future start kept, NaN build
time, ordering, network + airport + terminal scopes, both languages present.

### 3.3 The demonstration alert (A-3)

The content has no real critical notice, so the owner would never see the strip. One demonstration
notice is added in a **separate export, `DEMO_ALERTS`**, not in `NETWORK_NOTICES`. Only `AlertStrip`
and the notices page read it, so the concierge, search, the airport pages and the home hero strip
never see it and nothing reasons from it.

Revised: on the notices page the demonstration alert is **not** merged into the notice list
(`[...notices, ...DEMO_ALERTS]` in the first draft). Merged, it would have been counted by the page's
status card (`NoticesStatus`: "1 critical notice in effect now"), offered by the severity filter, and
shown as a collapsed row whose demonstration tag sits inside the closed `<details>`
(`notice-list.tsx:141`), so the first thing a reader saw was "Critical · Example of a critical alert"
with no Demo tag. Instead the notices page renders it above the filters as its own panel,
`<section id="demo-critical-alert" aria-labelledby="demo-critical-alert-title">` headed "Example of
a critical alert" / "Contoh amaran kritikal", with the octagon, the Demo tag and the body always
visible (no disclosure). `NoticesBrowser` and `NoticesStatus` receive only `getNotices()`.

| Field | Value |
|---|---|
| `id` | `demo-critical-alert` |
| `severity` | `critical` |
| `provenance` | `demo` |
| `stripText` en | Revised: "Example only: a critical disruption would be announced here." (shortened so the unclamped strip is at most two lines at 390 px; the body keeps the terminal-closure example) |
| `stripText` ms | Revised: "Contoh sahaja: gangguan kritikal akan diumumkan di sini." |
| `title` en / ms | "Example of a critical alert" / "Contoh amaran kritikal" |
| `body` en | "This concept shows how Malaysia Airports could announce a critical disruption on every page. Nothing is disrupted: this is a demonstration, not a real alert. Real alerts would come from Malaysia Airports' operations team." |
| `body` ms | "Konsep ini menunjukkan cara Malaysia Airports boleh mengumumkan gangguan kritikal di setiap halaman. Tiada gangguan berlaku: ini demonstrasi, bukan amaran sebenar. Amaran sebenar akan datang daripada pasukan operasi Malaysia Airports." |
| `sources` | `['prototype-method']` |
| dates | none (always active) |

- The strip shows it with the `ProvenanceTag provenance="demo" length="short"` ("Demo" / "Demo") and
  the words "Example only" first, so it cannot be read as a real disruption.
- Revised: the switch is a build variable, not a constant edited in code, so a test build and the
  owner can turn it off without a code change: `next.config.ts` inlines
  `MA_DEMO_ALERT: process.env.MA_DEMO_ALERT ?? 'on'` beside `MA_BUILD_TIME` (Stream A), and
  `notices.ts` exports `SHOW_DEMO_ALERT = process.env.MA_DEMO_ALERT !== 'off'`. Off, `DEMO_ALERTS` is
  empty, the strip is not rendered at all and the notices page shows no example panel (decision D-1).
- `/about-this-prototype`'s "What is verified and what is simulated" table gains a row "Critical alert
  strip: demonstration example" (keeps `corporate.spec.ts:264` honest).

### 3.4 Placement and look (A-4)

Order in the document and on screen (root layout, `src/app/[lang]/layout.tsx`):

`SkipLink` → **`AlertStrip`** → concept banner (midnight utility strip) → sticky `<header data-site-header>` → `<main>`.

The strip is the very first thing seen. Like the concept banner it is **not sticky**: it scrolls away,
and the sticky header behaves exactly as today (`--spacing-sticky`, `ScrollChrome`).

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ ⬣  Alert  Example only: a critical disruption would be announced here.  [Demo]  Details ›  │  (desktop: one line)
└──────────────────────────────────────────────────────────────────────────────────────────┘
┌──────────────────────────────────────────────┐
│ ⬣  Alert  Example only: a critical disruption │  (390 px: the demo alert in two lines;
│    would be announced here.  [Demo]  Details › │   a longer real alert simply wraps,
└──────────────────────────────────────────────┘   never an ellipsis)
```

Revised: the first draft clamped the text to one line from 48rem and two lines below, with the full
text only behind "Details". A critical alert is the one text on the site that must never be cut
("Terminal 1 closed until 18:00; use Terminal 2" loses its instruction), and at 768–1024 px a
110-character alert plus its label, tag and link does not fit one line. The text now wraps freely;
`stripText` stays ≤ 110 characters (schema), so a real alert is one line on desktop and two to three
on a phone. The strip is server-rendered, so a taller strip is in the first paint and cannot shift
the page.

| Part | Spec |
|---|---|
| Band | Full width. Background `critical-bg` (light #fde8e9, dark #4a161c); 1 px bottom border `critical-border`. Inner container `max-w-wide`, `px-4 sm:px-6`, `min-h-11` (44 px), `py-2` |
| Icon | `octagon-alert`, 20 px, `critical-fg`, `aria-hidden`. The octagon is the severity's shape everywhere (home strip, notices page) |
| Label | The word "Alert" / "Amaran", `type-body-sm` 600, `critical-fg` |
| Scope | Revised: only for airport or terminal notices: the name from `scopeOf()` (`notice-views.server.ts`) and a colon, 600, `ink` ("KLIA Terminal 1:"). Network notices show no scope (the region name and the word "Alert" suffice; it saves a line on phones) |
| Text | Revised: `stripText`, `type-body-sm` 400, `ink`, never clamped (see above), followed by the period in fixed words when the notice has dates (3.2) |
| Demo tag | The existing demo `ProvenanceTag` (short), only when `provenance === 'demo'` |
| Details | `link-action` in `critical-fg`, "Details" / "Butiran" + chevron, named "Details: {title}" / "Butiran: {title}" |
| More | When more than one alert is current: "+{n} more" / "+{n} lagi" link to `/notices`, after Details |
| High contrast | Border 2 px `critical-fg`; label underlined |
| Forced colours | `border: 1px solid CanvasText`; icon `forced-color-adjust: auto` |
| Print | Printed (critical information belongs on paper) |

New contrast pairs to add to `scripts/design-tokens.mjs` and pass at ≥ 4.5:1 in light, dark and both
high-contrast themes: `ink` on `critical-bg`, `critical-fg` on `critical-bg`, demo tag on `critical-bg`.
(Checked by hand for the light theme: `#b0121e` on `#fde8e9` is 6.1:1.) Revised: also the focus ring
(orchid) on `critical-bg` at ≥ 3:1, since the strip's links are the first focus stops after the skip
link, and `critical-border` against `page` at ≥ 3:1 or the strip's edge is carried by the background
change alone (decide from the measured value and record it).

Revised: **placement in code.** `SkipLink`, then `<AlertStrip lang={lang} />`, then `<SiteHeader>`
(which renders the concept banner and the sticky header), in `src/app/[lang]/layout.tsx`. Every route
under `[lang]` gets it, the `not-found.tsx` and `error.tsx` pages included. `src/app/global-not-found.tsx`
(unmatched URLs, its own bilingual document without the shell) should render the strip too, English
text with the Malay text beside it in `lang="ms"`, as that page does for its other copy; if it is
left out, the fix log says so.

### 3.5 Behaviour (A-5)

- **One alert at a time, no rotation.** Rotating text is moving content (WCAG 2.2.2) and is hard to read;
  the most recent critical alert shows, and "+n more" leads to the rest.
- **Not dismissible while it is critical.** A critical notice is short-lived and safety-related; the strip
  is one line on desktop and scrolls away with the page. (Decision D-2 if the owner wants a per-session
  "Hide".)
- **Ending while the page is open.** The server HTML is built at deploy time. A tiny client leaf
  (`AlertTimeState`, reads `useNow()`) replaces the text, at the same height, with "Ended {time}. See
  notices." / "Tamat {time}. Lihat notis." once `validTo` passes. It never removes the strip in the
  browser (that would shift the page); the next build drops it.
- Revised: **how "the same height" is built.** `AlertTimeState` renders both texts into one grid
  cell (`display: grid` on the wrapper, `grid-area: 1 / 1` on both); the one not in force has
  `visibility: hidden` and `aria-hidden="true"`. The cell is as tall as the taller text in every
  state, so the swap cannot change the strip's height at any width or text size. The server HTML
  shows the alert text (the snapshot before the clock is known). It is rendered only for notices
  with a `validTo`; the demonstration alert has none, so on today's content no client code runs in
  the strip at all.
- **Home hero strip.** `pickHeadlineNotice` (`airport/notice-utils.ts`) skips any notice already shown
  in the alert strip, so the same alert is never shown twice on the first screen.

### 3.6 Accessibility (A-6)

- `<section data-alert-strip aria-label="Critical alerts">` / "Amaran kritikal": a labelled region
  landmark before the banner landmark. No heading inside (an `h2` before the page's `h1` breaks heading
  order).
- **No `role="alert"`, no `aria-live`** on page load: a live region announced on every navigation would
  interrupt every page. Screen-reader users meet it as the first region after the skip link.
- Focus order: skip link (still the first focusable element) → Details → "+n more" → concept banner link
  → header. The skip link still targets `#main`.
- Severity is never colour alone: the octagon icon, the word "Alert" and the region name carry it.
- Targets: Details and More are at least 24 × 24 px, 44 px tall on touch.

### 3.7 Rendering without layout shift (A-7)

- `AlertStrip` is a **Server Component** in the root layout. Revised: it calls
  `stripAlerts([...getNotices(), ...DEMO_ALERTS], BUILD_TIME)`, where `BUILD_TIME` is
  `Date.parse(process.env.MA_BUILD_TIME ?? '')` at module level, exactly as `liveAtBuild` does
  (`airport/notice-views.server.ts:14`; move that constant to a shared `build-time.server.ts` rather
  than parsing it twice). No clock, `cookies()`, `headers()`, `searchParams` or URL hook is read in
  render, and the layout already reads its locale from `next/root-params`, so every page stays
  prerendered (`○` in the build output for every listed static route; check the build log in A3).
  It cannot know the current airport (the root layout has no `[airport]` param), so it shows the
  most recent critical alert for the whole network and names an airport's scope in words.
- Its height is in the static HTML from the first paint, whatever the language or text size, so it
  cannot shift the page. The only client code is `AlertTimeState` (text swap, same box).
- `data-site-header` stays in the HTML (checked by `layout-round4.spec.ts:272` and
  `polish-round5.spec.ts:41`).
- Production note (not built). Revised: with a real feed, the list would come from a `"use cache"`
  function with `cacheLife('minutes')` (stale 5 minutes, so it still joins the prerendered shell) and
  `cacheTag('alerts')`, invalidated from the operations system's route handler with
  `revalidateTag('alerts', { expire: 0 })`. Not `'max'`, as the first draft said: `'max'` serves the
  stale list to the next visitors while it revalidates (the installed `revalidateTag` guide), which is
  wrong for a safety alert. Visitors already on the site would still see the strip their client
  router cached for up to the stale time; a real system would add a small client poll of an alerts
  endpoint. None of this is built in round 14.

### 3.8 Where "Details" leads (A-8)

`/{lang}/notices#{id}`. The notices page already renders `id={notice.id}` on each item
(`airport/notice-list.tsx:113`). Add: critical notices first (already true via `sortNotices`), the same
octagon icon and "Alert" label, "Updated {time}" from `updatedAt`, and a `:target` style (a 2 px
`critical-border` ring, no animation) so the arrival point is obvious. The notices page keeps its own
heading order and its single status region.

Revised: on the notices page every item is a closed `<details>` (`notice-list.tsx:116`), so a reader
arriving from "Details" would land on a one-line summary with the body, sources and Demo tag hidden.
So a critical notice renders with `open` in the server HTML (it is short and the reader came for
it). The strip only ever links to critical notices and to the demonstration panel, so no script has
to open anything after load (opening a disclosure after hydration would push the items below it down
without user input, a layout shift). Every `demo` notice also shows its Demo tag in the summary line,
not only in the body. The demonstration alert itself is the separate
panel described in 3.3, which has no disclosure. The `:target` ring and `scroll-margin-top` clear the
sticky header (`scroll-mt-28` today; use `calc(var(--spacing-sticky) + 1rem)`).

---

## 4. Proportion: every box the same size (Stream A, shops in Stream B)

### 4.1 The rule (P-1)

**In every listed grid or card list, every box has the same width and the same height as every other
box in that grid, at every width, in English and in Malay.** Text length never changes a box's size.
Larger text (125 % setting, 200 % zoom, WCAG 1.4.12 spacing) may make boxes taller, but they grow
together and stay equal.

### 4.2 Technique (P-2)

Fixed content slots, not fixed pixel heights (fixed heights would clip text under 1.4.12):

```css
/* globals.css (Stream A): utilities used by every listed grid */
@utility grid-uniform { display: grid; grid-auto-rows: 1fr; }          /* every row as tall as the tallest */
/* Revised: two kinds of slot. slot-N reserves N lines and never hides text; clamp-N also clamps. */
@utility slot-1 { min-height: 1lh; }
@utility slot-2 { min-height: 2lh; }
@utility slot-3 { min-height: 3lh; }
@utility clamp-1 { min-height: 1lh; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 1; line-clamp: 1; overflow: hidden; }
@utility clamp-2 { min-height: 2lh; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; }
@utility clamp-3 { min-height: 3lh; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden; }
@utility card-uniform { display: flex; flex-direction: column; height: 100%; }  /* footer row uses mt-auto */
```

Revised: **which slot to use.** The first draft clamped every slot. That would have hidden essential
information whenever a value outgrew its reservation (a car park's daily maximum, a help-desk e-mail
address, an "At a glance" figure, a lounge's hours, in Malay or at 125 % text), and under WCAG 1.4.12
text spacing it would have cut authored copy on cards that have no detail page to show it in full.
The rule now:

| Content | Utility | Why |
|---|---|---|
| Authored copy (titles, bodies, notes, labels we write) | `slot-N` | Must be readable in full on the card; P-T3 keeps it within its reservation at default settings, and when text spacing or zoom makes it longer the card grows and `grid-uniform` grows its row-mates with it |
| Essential values: times, dates, hours, gates, belts, prices, phone numbers, e-mail addresses, figures, codes | `slot-1` (with `overflow-wrap: anywhere` for e-mail addresses and URLs) | Never truncated |
| Listing data names that can be long and have a full-text target (shop, restaurant and place names from Malaysia Airports' listing, brand names) | `clamp-N` | The tile or card links to the floor plan, outlet page or detail page, which shows the full name; the full name is in the DOM and in the link's accessible name |
| One-line meta made of listing data ("Cafe · Terminal 1 · Airside") | `clamp-1` | Each part is repeated on the target |

Equal heights therefore come from two things together: reservations sized so that, at the default
text size and spacing, no unclamped slot ever exceeds its reservation (P-T3 and P-T7 check this in
both languages at 320, 390 and 1440 px), and `grid-uniform`, which keeps any growth equal across a
grid.

1. **Each card is a stack of named slots**, each with a reserved line count in `lh` units of its own
   type style, so the reservation scales with the text: media (fixed `aspect-ratio`), eyebrow or meta
   (`slot-1`), title (`slot-2`, or `slot-3` where measured Malay needs it), body (`slot-2` or `slot-3`),
   fact rows (a fixed number, each `slot-1`), footer (one row, `mt-auto`). Revised: the `lh` unit
   resolves against the slot element's own `line-height`, so the type utility goes on the slot
   element itself, not on a parent.
2. **Optional fields keep their slot.** A missing value prints the existing "not published" wording in
   `ink-2` (for example "Hours not published"), never an empty gap and never a collapsed slot.
3. **Chip rows become one text line** ("Airside · Halal · Open now") in a `clamp-1` when every part is
   repeated on the card's target, otherwise a `slot-1` sized so it fits; a chip row that can wrap is
   not allowed in a uniform card.
4. **Media** use fixed ratios: photographs 3:2, logo plates 3:2, portraits 4:5.
5. **The grid** is `grid-uniform`, so if anything still grows (200 % zoom, user style sheets) every row
   takes the tallest row's height. `items-start` is removed from every listed grid.
6. **Subgrid is not required.** Because every slot has a fixed line count, titles, meta and actions
   already line up across a row. (Use `grid-template-rows: subgrid` only if a reviewer finds a
   misalignment the slots do not fix.)
7. **Long cards are summarised.** A card shows at most three key facts. The rest move to a detail
   page, a "All details" disclosure **below** the grid, or a comparison table (car parks already have
   the cost matrix in `transport.spec.ts:172`).

### 4.3 Text longer than its slot (P-3)

- The clamp is visual only: the whole text stays in the DOM, so screen readers read it all, the link's
  accessible name is the full name and find-in-page finds it. The detail page or disclosure shows it
  in full.
- Revised: **Curated copy must fit its reservation.** Titles and bodies we write are never clamped
  (`slot-N`, see 4.2); at the default text size and spacing they must also not exceed their reserved
  lines in either language at 320, 390 and 1440 px, or that card would be taller than its neighbours
  in every row. If one does, shorten the copy or raise that grid's reservation. Test P-T3 checks it.
- **Listing data may clamp** (brand names, place names, airline names from Malaysia Airports' listing),
  only with `clamp-N` and only where the card's link leads to the full text.
- Revised: **Never clamped**, whatever the source: times, dates, opening hours, gates, belts, prices,
  phone numbers, e-mail addresses, figures and codes.
- No `title` tooltips (they do not work on touch and duplicate the name for screen readers).

### 4.4 Grids that change (P-4)

P1 = must, this round. P2 = should, after P1 passes. Column counts are phone (390) / tablet (768) /
desktop (1440). "Slots" is the order from top.

| # | Grid | Source | Measured problem (code map) | Cols | Slots after | Stream |
|---|---|---|---|---|---|---|
| 1 | KLIA car parks | `parking/car-park-list.tsx:171`, `car-park-card.tsx:105-171` | 102 px apart side by side; 765–1002 on phones | 1/2/2 | name 2, operator·terminal 1, 3 key facts (availability, walk to terminal, daily maximum) 1 each, footer | A |
| 2 | Transit: between the terminals | `[airport]/transit/page.tsx:178` | 69 px | 1/2/3 | mode 1, title 2, body 3, 2 facts, footer | A |
| 3 | Transit: long layover | `transit/page.tsx:280` | 93 px | 1/2/3 | media 3:2, title 2, hours 1, location 1, footer | A |
| 4 | Transit: leaving the airport | `transit/page.tsx:291`, `guides/fact-card.tsx` | 89 px | 1/2/3 | title 2, body 3, footer | A |
| 5 | Transit: first flight late | `transit/page.tsx:325` | 43 px in Malay | 1/2/3 | title 3, body 3 | A |
| 6 | Terminal transfers | `transport/terminal-transfers.tsx:44/63` | 14 px | 1/2/2 | mode 1, title 2, 3 facts | A |
| 7 | Lounges | `[airport]/lounges/page.tsx:97`, `commerce/lounge-card.tsx` | 424–559 per row | 1/2/2 | logo plate 3:2 (typographic tile), name 2, zone·terminal·level 1, hours 1, who can enter 2, price 1, footer | B |
| 8 | Shop and dine | `commerce/outlet-directory.tsx:524` | 278–423 | section 6 | section 6 | B |
| 9 | Facilities place lists | `facilities/place-listing.tsx:52` | 151–251 | 1/2/3 | name 2, location 2, hours 1, footer | A |
| 10 | Facility cards | `facilities/facilities-directory.tsx:288/294/318`, `facility-card.tsx` | 540–586 | 1/2/2 | media 3:2, title 2, body 3, 3 facts, footer | A |
| 11 | Help topics | `app/[lang]/help/page.tsx:101` | 223–265 | 1/2/4 | icon, title 2, body 3, link | A |
| 12 | Contacts (help and airport) | `help/contact-list.tsx:10`, `[airport]/page.tsx:368` | 80–166 | 1/2/3 | name 2, role 1, phone 1, email 1, hours 1 | A |
| 13 | At a glance (airport) | `[airport]/page.tsx:173` | 96–114 on phones | 1/2/4 | label 1, value 1 (`type-display-sm`), note 2 | A |
| 14 | Leadership | `corporate/leadership/page.tsx:62`, `leader-card.tsx:124` | 421–485; 353–478 on phones | 2/3/6 | portrait 4:5, name 2, role 2 | A |
| 15 | Guides hub and related guides | `guides/guide-index.tsx:73`, `guides/[topic]/page.tsx:123, 160`, `next-step-cards.tsx:17` | 286–448 on phones; `items-start` | 1/2/3 | media 3:2 (every card gets the photo slot; text cards use the guide's pattern art), eyebrow 1, title 2, body 3, footer | A |
| 16 | News | `corporate/media-list.tsx:29/59` | 289–487 on phones | 1/2/3 | date 1, title 3, summary 3, footer | A |
| 17 | Corporate recognition | `corporate/fact-list.tsx:38` | 191–239 | 1/2/3 | figure 1, label 2, source 1 | A, P2 |
| 18 | Map: places not on the plan | `map/map-explorer.tsx:1049` | 158–221 | 1/2/3 | name 2, location 2, footer | A, P2 |
| 19 | My journey panels | `flights/my-journey.tsx:240` | 60 px | 1/2/2 | equal height (`grid-uniform`), content top-aligned | A, P2 |
| 20 | Transport options | `transport/transport-planner.tsx:205` | 317–687 on phones | 1/1/1 | mode 1, title 2, 3 facts, price 1, footer; details in a disclosure below each list | A, P2 |

Already uniform and left alone: home carousel and gateways, airport "Explore", hub tiles, news teasers
at 1440, quick actions at 1440, the corporate section index.

Revised: in the table above, "name 2", "title 2" and so on are reservations, and the utility follows
4.2: the car-park facts (grid 1: availability, walk time, daily maximum), contact phone, e-mail and
hours (grid 12), the "At a glance" value (grid 13), lounge hours and price (grid 7) and transport
prices (grid 20) are `slot-1`, never clamped; an e-mail address wraps anywhere rather than being cut.
Only names from Malaysia Airports' listing in grids 7, 8, 9 and 18 use `clamp-N`.

---

## 5. Flights board (Stream B)

### 5.1 One row per flight (F-1)

Today each flight is rendered twice (a table row and a card) and CSS shows one
(`flight-board.tsx:300-314`). With a whole day of flights that doubles the DOM. The new board renders
**one element per flight**, an `<li data-flight-row>` in an `<ol>` per hour group, laid out with CSS
grid. A container query on the board switches between the two layouts below at **60rem** (was `@4xl`,
56rem: at 56rem the fixed columns would leave the destination under 150 px). The `<table>` markup
goes; each row's link carries the full accessible name (section 5.7).

Revised: the rows stay client-rendered, as today. `FlightBoardExplorer` is a Client Component and
the rows come from the feed route handler (`/[lang]/[airport]/flights/feed`) after hydration; the
static HTML holds the board frame and its loading state (`flight-board-explorer.tsx:420`). Nothing in
this section adds server work, request data or a clock to the static shell: "now", the day boundary
and every relative label come from the feed hook's `now` (`useNow` through `useSyncExternalStore`),
URL state from `useUrlSearchParams` (no `useSearchParams`, which would need a Suspense boundary), and
the IntersectionObserver lives in an effect. `FlightRow`'s other users keep working: its `layout`
prop still accepts `'card'` (search results, `search/search-results.tsx`), and `'table'` becomes an
alias of the wide row.

### 5.2 Row anatomy (F-2)

**Wide (board container ≥ 60rem: 1024 px windows and up), 64 px, one line:**

```
| 09:15        | [ MALAYSIA AIRLINES ] | MH 2626 +1 | Kota Kinabalu  BKI          | T1 · C12 | ● Boarding        | ☆ |
  time 6.5rem    mark 7.5rem × 2.25rem   flight 6rem   destination 1fr (min 12rem)   gate 7rem  status 10.5rem      save 2.75rem
  column gap 0.75rem, row padding 1rem each side
```

**Stacked (board container < 60rem: phones and 768 px), 92 px, three lines:**

```
┌─────────────────────────────────────────────┐
│ 09:15  Kota Kinabalu  BKI                 ☆ │  line 1, 24 px: time 19/600 accent · city 17/600 (one line) · code 14 · save
│ [ MALAYSIA AIRLINES ]  MH 2626              │  line 2, 22 px: mark 7rem × 1.375rem · flight 14/600 · airline 14 ink-2 (Revised: shown on phones too, truncating first)
│ ● Boarding                      T1 · Gate C12 │  line 3, 20 px: status 14/600 tone · terminal and gate 14
└─────────────────────────────────────────────┘
  padding 10 px top and bottom, gaps 4 px and 2 px; rows separated by a 1 px `line` hairline, no per-row box
```

- **Departures** show the gate; **arrivals** show the baggage belt in the same slot ("Belt 7" /
  "Karusel 7"), as `standLabel` does today.
- **Moved flights**: line 1 shows the time that now applies, in the delayed tone's foreground; the
  status line reads "● Delayed · was 09:15" / "● Lewat · asal 09:15" (the "was" part truncates first).
  Wide layout: the old time struck through in 14 px before the new one, inside the time column.
- **Cancelled**: time struck through, city struck through, status "Cancelled" in the cancelled tone.
- **Day mark**: a flight on another day than the group shows "+1" after the time (spoken "tomorrow").
- **Save** keeps `aria-pressed`, a 44 px target that overlaps the row padding.
- The whole row is clickable through a stretched link on the city (as today); focus rings the row.

**Uniform heights (F-3).** Every line is one line (`white-space: nowrap; overflow: hidden;
text-overflow: ellipsis`) and the row uses `min-height` in rem (`--spacing-row-board: 4rem`,
`--spacing-row-board-stacked: 5.75rem`), so:

| View | Row height | Rule |
|---|---|---|
| 390 and 768 px (stacked) | 92 px | every row, en and ms, departures and arrivals |
| 1024 and 1440 px (wide) | 64 px | every row |
| 360 and 320 px (stacked) | Revised: 92 px | every row; cities may truncate at 320 (the code stays) |
| 125 % text setting | 115 px stacked, 80 px wide | scales with rem, uniform |
| 200 % browser zoom (a 195 CSS px board) | Revised: narrow variant below **17.5rem** of board container (starting value; see below): four lines (status alone on line 3, gate on line 4) | uniform within the list |
| WCAG 1.4.12 spacing | taller, never clipped | every row has the same number of lines, so they grow equally |

Revised: the first draft put the narrow variant below 22rem. Container queries in `rem` follow the
text-size setting (the header already relies on this), so 22rem would have switched a 390 px phone at
125 % text (358 px of board = 17.9rem) and every 360 px phone at 100 % (328 px = 20.5rem) to the
four-line variant, contradicting the 92 px and 115 px rows in this table. 17.5rem keeps 320 px phones
at 100 % (18rem) and 390 px at 125 % on three lines and still catches 200 % zoom (about 10rem). Stream
B measures where line 1 can no longer hold the time, the airport code, the save button and 8rem of
city, records that width as the threshold, and F-T1/F-T2 pin the expected variant at each tested
width and text size.

**What never truncates**: the time, the status word, the gate value, the flight number, the airport
code. **What truncates first**: the airline name, then the "was 09:15" note, then the city. At 390 px
line 1 leaves about 228 px for the city (after the 44 px save target), enough for the longest demo
name, "Kuala Lumpur (Subang)" (193.5 px at 17/600 in Inter, measured from the font's advance widths);
test F-T2 fails if any demo city truncates at 390 px and 100 % text in either language, and lists
those that truncate at 320 px and at 125 %. Revised: how: every line is a flex row with exactly one
part that may truncate (line 1 the city, line 2 the airline name, line 3 the "was 09:15" note; in
the wide row the destination cell and the airline name). That part is `min-width: 0; flex: 1 1 auto;
overflow: hidden; text-overflow: ellipsis; white-space: nowrap`; every other part is `flex: none;
white-space: nowrap`.
Each row's link and save button carry `scroll-margin-top: calc(var(--spacing-sticky) +
var(--spacing-board-divider) + 0.5rem)`, so a focused row is never under the sticky header and its
hour divider (WCAG 2.4.11).

### 5.3 Airline mark (F-4)

- A white **logo plate** (`logo-plate` token, white in every theme and on the midnight board, radius
  6 px, 1 px `line` hairline on the light theme only) of fixed size: 7rem × 1.375rem stacked,
  7.5rem × 2.25rem wide. It is the first thing in the row's reading order after the time.
- The mark is an `<img src={manifest.file} alt="" width height decoding="async" loading="lazy">`
  (Revised: the URL Next.js gives the statically imported file, `/_next/static/media/…svg`, section 8.2) in **full colour** (recognition is the point; decision D-3), sized by `fitLogo()`
  (section 8.4) inside a 2 px inner padding. `alt=""` because the airline's name is in the row's text
  and accessible name.
- **Fallback (MH, OD, CX and any future airline without a usable mark):** the same plate with the
  airline's short name set in the site font, 600, 12 px in both layouts (Revised: 13 px is not a step
  of the new scale), `ink`, one line, centred. It is the "wordmark tile", not a monogram, and it is
  the base everything else upgrades from.
- Revised: **plate names are authored to fit.** The stacked plate's text box is 108 px (112 px less
  2 px padding a side), and SF on Apple devices sets a little wider than Inter. Measured in Inter at
  12 px weight 600: "Malaysia Airlines" 98.6 px, "Cathay Pacific" 83.8 px, "Batik Air Malaysia"
  103.4 px (too close to 108 px for SF), "Batik Air" 48.7 px. So the plate names are "Malaysia
  Airlines", "Batik Air" and "Cathay Pacific", held in a `plateName` field beside the airline's full
  name (the full name stays in the row text and the link's name). Rule: a plate name measures ≤ 100 px
  in Inter at 12/600; F-T15 checks that no plate name overflows its plate (`scrollWidth ≤ clientWidth`)
  at any tested width or text size.
- `AirlineBadge` (`flight-status-pill.tsx:49`, a coloured two-letter code) is replaced by `AirlineMark`
  everywhere (board, flight page, My journey, home preview); the hash colours go.

### 5.4 Status, codeshares and long names (F-5)

- **Status** = an 8 px dot in the tone's `-solid` colour + the word in the tone's `-fg` colour, 14 px
  600. Tones are the existing flight status tones (scheduled, on time, boarding, delayed, cancelled,
  landed, departed), which already pass 4.5:1 on the board surface in every theme. Boarding and final
  call keep the live ring (CSS). Colour is never alone: the word is always there.
- **Codeshares**: one row per operating flight. Wide layout: "+2" after the flight number, a `fill`
  pill, 12 px, named "and 2 codeshare flights: QR 8452, KL 4102". Stacked: in the accessible name only.
  Search by a codeshare number finds the operating row (Stream B adds `codeshares` to the search text).
- **Long names**: one line with an ellipsis; the airport code beside the city never truncates; the full
  name is in the link's accessible name and on the flight page.

### 5.5 Seamless scroll (F-6)

**Data.** The feed already returns a whole local day per date and direction
(`GET /[lang]/[airport]/flights/feed?date&dir&at`; KLIA has about 140 lines per direction per day).
No API change. The client asks for today's date; tomorrow's date is fetched in the background once
80 % of today's rows are rendered. Revised: the explorer asks for both directions, as today, so the
tab switch stays instant; tomorrow joins the 30-second refresh only from the moment it is fetched
(four feed requests per refresh instead of two). The feed route reads its query string, so it stays a
per-request handler (`ƒ`); nothing about it moves into the static shell.

**Order and range.**

- The list starts at the current board start (`boardRange`: 10 min back for departures, 45 min for
  arrivals) and runs **in time order to the end of the local day**. The window "Earlier" and "Later"
  steps (`flight-board-explorer.tsx:318/326`) and the 3-hour window go; "Later" is replaced by scrolling.
- "**Show earlier flights today ({n})**" at the top of the list adds the finished flights of today
  above the first row (user action, so no CLS; focus stays on the button).
- At the end of today: "**End of today's departures.**" and a button "**Show tomorrow's departures
  ({n})**". Tomorrow is only ever added by that button, so auto-loading always stops at the day boundary
  and **the footer is reachable** by scrolling past the end. After tomorrow is added, the same pattern
  repeats for the day after, up to `DAYS_AHEAD`.
- Revised: **the list's start is anchored.** `boardRange` moves with the clock; the first draft would
  have dropped the top rows every 30 seconds as its start moved forward. The start instant is fixed
  when the list is first built (first feed answer, a filter or direction change, "Refresh list",
  "Show earlier flights today") and does not move on refresh.
- Revised: **a quiet night still opens on flights.** Redesign round one (critique item 1) made a quiet
  night extend the board to the next flights instead of opening on an empty board, and
  `flight-round5.spec.ts:141` tests it. That rule stays: when the default view (no search, no status
  filter) has fewer than 8 flights left today at the anchor, the first render also includes
  tomorrow's flights, under the "Tomorrow · Wednesday 9 December" divider, up to 30 rows in all. This
  is part of the first render (the block the loading state already occupies), not an automatic
  append, and the list still ends at the end of tomorrow with the same "End of …" block and button,
  so the footer stays reachable.
- Revised: **a skip link past the list.** A full day is up to about 140 rows with two tab stops
  each. Before the first hour group, a link "Skip to the end of the list" / "Langkau ke hujung
  senarai", visible on focus, moves focus to the block after the list (the "Show more" button, or
  the "End of today" block). It is the keyboard user's way to the footer without tabbing through
  every row.

**Rendering in pages.**

- First render: 30 rows (`BOARD_PAGE = 30`, replacing `BOARD_ROW_LIMIT = 40`).
- A sentinel `<div aria-hidden>` after the last row is watched by one `IntersectionObserver`
  (`rootMargin: '0px 0px 1200px 0px'`); when it intersects, the next 30 rows of the same day render.
- Revised: **never append under the reader's eyes.** Rows appended below the last row push down the
  "Show more" block and the footer. Scrolling is not "recent input" for CLS, so if those were in view
  (a reader who flung or dragged the scrollbar to the end before the next page rendered) the push
  would count as a layout shift of up to the whole viewport. The observer therefore appends only
  while the sentinel is wholly below the viewport (`entry.boundingClientRect.top >=
  window.innerHeight`; not `entry.rootBounds`, which includes the 1,200 px margin; neither read forces
  layout). If the sentinel is already in
  view, nothing is appended automatically; the reader sees "Show 30 more" and presses it (user
  input, excluded from CLS). In normal scrolling the 1,200 px margin means the next page is always
  rendered before the end is reached.
- **A visible "Show 30 more ({n} left today)" button is always under the list** while rows remain: it
  is the keyboard path, the fallback when `IntersectionObserver` is missing, and it never disappears
  while there is more. Pressing it adds rows; focus stays on it (the new rows are above it in the tab
  order, so Tab from the last old row reaches the first new row).
- While the next page is being prepared (it is local data, so normally one frame) the list keeps its
  height; there are no skeleton rows inside the list once it has rendered.

**Dividers.** Each hour group starts with a sticky divider (2.25rem, `top: var(--spacing-sticky)`,
`bg-board-raised/95` with blur, as today): "From 14:00 · 9 flights" and, on its right, the
demonstration tag, so every scrolled view of the board shows one (content-integrity-01). The first
group's divider reads "**Now · 14:32**" (the local time, updated each minute on the client from the
feed hook's clock, never `Date.now()` in render). The first group of the next day reads "**Tomorrow ·
Wednesday 9 December**".

**Position and focus.**

- Appending never moves anything above the reader. Filters do not move focus.
- When a filter changes and the list's top is above the viewport, the list scrolls to its top
  (instant under reduced motion) and focus stays on the control.
- Returning from a flight page: the flight page's "Back to board" link carries `#{flightId}`; on load the
  board renders pages until that row exists (today only), scrolls it to the centre and focuses its
  link. With a preserved route (Activity) the list and scroll are simply kept.

### 5.6 Refresh without shifting the list (F-7)

The feed refreshes every 30 s (`use-flight-feed.ts:52`). On refresh:

- **Rows update in place**: time, gate, belt and status change inside the same box (same height).
- **Rows are never inserted or removed automatically.** A flight that departs stays in the list with
  status "Departed"; a new flight in the rendered range is not inserted. Instead a pill appears at the
  top of the list: "**{n} updates · Refresh list**" / "**{n} kemas kini · Muat semula senarai**".
  Pressing it applies additions and removals (user input, so not counted as a shift) and announces
  "List updated".
- Revised: **rows are never reordered automatically either.** The list is sorted by the time that
  applies, so a delay would otherwise move a row down the list (and into another hour group) on the
  next refresh: a shift with no input. Between the reader's own actions the order and the hour group
  of every rendered row are frozen; a delayed flight keeps its place and shows its new time there,
  and it counts towards the pill's "{n} updates". "Refresh list", a filter, a direction change or a
  reload re-sorts. The frozen list is held as an ordered array of flight ids per day; each refresh
  only looks up the latest data for those ids.
- Revised: the pill must not push the rows down when it appears (no input, so it would count as a
  shift), and a reserved empty slot would cost the phone's first screen a row. So it floats: a
  zero-height sticky anchor at the top of the list (below the hour divider) holds the pill,
  absolutely positioned and centred, 36 px tall (44 px target on touch), with a shadow. It moves
  nothing. While it shows, the rows' `scroll-margin-top` grows by its height, so a row that receives
  focus is never under it (WCAG 2.4.11).
- Pause (WCAG 2.2.2), the hold while a row has focus or the pointer, stale-data handling and the
  last-known answer stay as today.

### 5.7 Accessibility and announcements (F-8)

- Structure: the board region keeps its heading and caption text. Revised: each hour group is a plain
  `<div>` holding its divider as an `<h3>` (under the board's `<h2>`) and an `<ol>` of rows. Not a
  named `<section>`, as the first draft had: a `<section>` with an accessible name is a region
  landmark, and a day's board would have added about 20 landmarks to the page's landmark list.
  Headings still let a screen-reader user jump hour by hour. Each row's link name reads in full (and
  contains the link's visible text, the city, for WCAG 2.5.3): "MH 2626, Malaysia Airlines, to Kota Kinabalu (BKI), 09:15, Terminal 1 gate C12,
  Boarding" (and "delayed to 09:40", "and 2 codeshare flights …" when they apply). Visible cells that
  repeat the name are `aria-hidden`.
- **Loaded counts**: one polite status region (the existing `countRegion`) says
  "Showing 60 of 142 departures today" / "Memaparkan 60 daripada 142 penerbangan berlepas hari ini"
  after a page is added (debounced 500 ms, once per load, never on refresh).
- The "updates" pill is a button with its count in its name; pressing it announces the result once.
- Reduced motion, high contrast and forced colours: rows keep their hairlines (`CanvasText` in forced
  colours); the status dot gets a 1 px `CanvasText` ring.

### 5.8 URL and filters (F-9)

- Kept: `?dir=d|a`, `?t=T1|T2`, `?q=` (80 characters, active from 2), `?s=` status groups. New:
  Revised: `?date=YYYY-MM-DD` (the airport's local date) when the reader has opened a later day, not
  the first draft's `?day=tomorrow`, which would mean a different day when the link is opened after
  midnight. A date before today or beyond `DAYS_AHEAD` opens today's list with a one-line note
  ("That day is not on the board; showing today."). All of it is read with `useUrlSearchParams` and
  written with `history.replaceState`, as today.
- Filters, terminal chips and status chips apply to the whole day; any change resets to the first 30
  rows of the filtered list. Search covers today and tomorrow, as today, and shows results grouped by
  day with the same rows.
- The status chips still appear only after the feed answers (round-5 CLS note); their row keeps its
  reserved height.

### 5.9 Performance on phones (F-10)

- Each hour group gets `content-visibility: auto` and `contain-intrinsic-size: auto calc(var(--rows) *
  var(--row-h) + var(--spacing-board-divider))` (rows are a known height, so the estimate is exact and
  the scrollbar does not jump). Revised: `--row-h` is one custom property that the board's container
  queries set to the row height of the layout in force (wide 4rem, stacked 5.75rem, narrow variant
  its own value); the first draft used the stacked height in every layout, which is wrong by 28 px a
  row on desktop. Test that the sticky dividers still stick inside groups (the board's `overflow-clip`
  and the groups' paint containment create no scroll container, so they should).
- Revised: **short windows.** Where `ScrollChrome` already compacts the chrome (window under 40rem
  high, or text at 112 % and up, `scroll-chrome.tsx`), the hour dividers are `position: static`, so
  sticky header plus sticky divider never cover most of a 200 %-zoomed phone screen.
- Rows stay memoised (`flight-row.tsx`); a refresh re-renders only changed rows.
- Logos: 18 small SVG files (target ≤ 6 KB each after SVGO). Revised: statically imported (8.2), so
  Next.js serves them from `/_next/static/media/` with a hashed name and its own immutable cache, as
  the Malaysia Airports logo already is (`art/mahb-logo.tsx`). The first draft's `public/logos/` plus a
  `Cache-Control` rule in `next.config.ts` was not dependable: the installed docs say `public/` files
  are served with `max-age=0` and that Next.js owns caching of immutable assets. `loading="lazy"`
  except for the first 8 rows rendered, which are `eager`.
- Budgets: rendering one page of 30 rows ≤ 16 ms of scripting at 4× CPU throttle (Performance panel or
  `PerformanceObserver` long tasks: no long task over 50 ms per page); INP ≤ 200 ms for "Show 30 more"
  and for a filter change at 4× throttle; CLS ≤ 0.01 while scrolling through the whole day.

### 5.10 Previews (F-11)

The home and airport previews (`home-sections.tsx`, `[airport]/page.tsx`) keep their 5 to 6 rows and
"See all flights" link, using the same row component and heights. They do not page or scroll. Their
public props (`FlightBoard`, `FlightBoardExplorer`) stay compatible so Stream A's pages need no change.

Revised: that promise covers every export of `src/components/flights/**` that a file outside Stream
B imports today, not only those two: `FlightRow` (search results), `flightHref`, `rowDayLabel`,
`FlightStatusPill`, `datesInRange`, `FlightBoard`, `FeedNotice`, `FlightSearchBox`, `OpsStatus`,
`OpsStatusSection`, `StepLine`, `DEADLINE_KEYS`, `useFlightDirection`, `directionForMode`,
`resetFlightDirection`, `NeedsControl`, `MyJourney`, `CarParkOption` and `journeyExtras` (found with
`grep -rn "@/components/flights/" src` outside `src/components/flights/`), and likewise every
`@/components/commerce/` export used by Stream A's pages. Names and props stay; if one must change,
Stream B lists the call sites in the shared checklist and Stream A edits them.

---

## 6. Shops directory (Stream B)

### 6.1 Shape (S-1)

A store directory in the manner the owner described from Premium Outlets: a wall of equal logo tiles,
an A–Z index and quick filters. Shops, dining and services share it (the directory already merges the
8 curated outlets with the 214 floor-plan places: T1 63 shops + 51 dining, T2 57 + 43). Lounges keep
their own page but use the same tile (grid 7 in section 4.4).

```
Desktop (1440)                                             Phone (390)
┌───────────────┬────────────────────────────────────┐    ┌──────────────────────────┐
│ Search        │ All · Shops · Dining     T1 | T2    │    │ Search                   │
│               │ A B C D E F G … X Y Z #   (sticky) │    │ All·Shops·Dining  T1|T2  │
│ Category      │ ─────────────────────────────────── │    │ Filters (2)              │
│ □ Fashion 33  │ A                                   │    │ A B C D E F G H I … (→)  │
│ □ Cafes 37    │ [logo][logo][logo][logo][logo]      │    │ A                        │
│ …             │  name  name  name  name  name       │    │ [ logo ] [ logo ]        │
│ Zone          │  meta  meta  meta  meta  meta       │    │  name     name           │
│ Open now  ○   │  open  open  open  open  open       │    │  meta     meta           │
│ Halal     ○   │ B                                   │    │  open     open           │
└───────────────┴────────────────────────────────────┘    └──────────────────────────┘
```

### 6.2 Tile (S-2)

| Slot | Spec |
|---|---|
| Logo plate | `aspect-ratio: 3 / 2`, `rounded-xl` (20 px), `surface` background with a 1 px `line` hairline, logo centred and sized by `fitLogo()` (section 8.4). Shop marks are **one ink** (`ink`, via CSS `mask-image` of the same SVG with `background-color: currentColor`), so logo tiles and typographic tiles read as one family; marks flagged `mono: false` in the manifest (solid discs and squares: 7-Eleven, McDonald's, illy) show in colour. Decision D-3 |
| Revised: one ink in every mode | The mask's `background-color: currentColor` becomes the system background colour in forced colours (Windows contrast themes force backgrounds), so the mark would vanish into the plate. Under `@media (forced-colors: active)` the mask element gets `forced-color-adjust: none; background-color: CanvasText` and the plate a `CanvasText` border. In print, `print-color-adjust: exact` on the mask so the mark is not dropped with other backgrounds |
| Typographic tile (no usable logo, about 70 % of brands) | The same plate with the brand name in 600, 17 px (title-sm), `ink`, centred, `text-wrap: balance`, `clamp-3` (Revised: clamped, listing data), `aria-hidden` (the name below is the real text). No monogram, no category icon |
| Halal | When `halal` is published, a "Halal" chip in the plate's top-left corner (absolute, so it never changes the size) |
| Name | `type-title-sm` (17/600), `clamp-2` (Revised: listing data with a full-text target), the full name in the DOM |
| Meta | `type-body-sm` `ink-2`, `clamp-1`: "Cafe · Terminal 1 · Airside" (terminal only when both terminals are shown) |
| Status | `type-body-sm`, `slot-1` (Revised: never clamped; it carries a time): "● Open now · until 23:00", "Closed · opens 06:00", or "Hours not published" in `ink-2`. Every status string must fit one line at the narrowest tile (about 150 px of text at 320 px) in both languages; if one does not, shorten the string (for example "No hours listed" / "Tiada waktu"), never cut it. Server HTML prints "Hours" in the slot; the client fills it (same height, so no shift) |
| Link | The whole tile is one link (stretched): curated outlets → `/[airport]/shop-dine/[outlet]`; listing places → the floor plan with the place selected (the existing `mapHref`, which opens its details card, design-system 18.5). The tile's last slot ends with a small `arrow-right` or `map-pin` icon to say which |
| Hover and focus | Lift 2 px and `shadow-md` (`motion-ok`); a one-ink mark crossfades to its colour version (an `<img>` of the same file over the mask, opacity 0 → 1, 240 ms, CSS, pointer devices only). Press: scale 0.98 |
| Accessible name | "{name}, {category}, {terminal}" + ", show on floor plan" for listing places |

Tile widths come from the grid, so every tile in a grid is the same size:
`grid-template-columns: repeat(auto-fill, minmax(min(10.5rem, calc(50% - 0.375rem)), 1fr))`,
gap 12 px phone / 16 px desktop. That gives 2 columns at 320 to 480 px, 4 at 768, and 4 to 5 beside
the 18rem filter rail at 1280 to 1440. `grid-uniform` keeps rows equal.

Revised: each letter group is its own grid, and `grid-auto-rows: 1fr` equalises rows only inside one
grid. Tiles are equal across the whole directory (S-T1) only because every text slot is clamped or
fits its reservation at the default text size, so no tile anywhere can be taller than another. Under
the 125 % setting, 200 % zoom or WCAG 1.4.12 spacing, tiles may differ between letter groups (never
within one); S-T1 checks equality across groups at default settings and within groups otherwise.

### 6.3 A–Z index and groups (S-3)

- **Default order is A–Z**, grouped by first letter (digits and symbols under "#": 7-Eleven,
  % Arabica). Revised: each group is a `<div>` (not a named `<section>`: 27 region landmarks would
  swamp the landmark list) with its heading `<h3 id="az-{letter}">` in `type-display-sm`, the count in
  `type-body-sm ink-2`, then the tile grid as a `<ul>`. The directory itself sits under an `<h2>`
  ("All shops and restaurants" / "Semua kedai dan restoran"), so the order is h1 page, h2 directory,
  h3 letters. Sorting uses `localeCompare(…, lang)` on the displayed name.
- **Jump bar**: `<nav aria-label="Jump to letter">` / "Lompat ke huruf", 27 items, sticky under the
  header (`top: var(--spacing-sticky)`), 2.75rem tall, 14 px 600. Letters with places are links to
  `#az-{letter}`; following one moves focus to the group heading (`tabIndex={-1}`), smooth scroll only
  when motion is allowed. Letters with none are shown in `ink-3` and `aria-hidden` (not focusable).
  Phones: one row that scrolls sideways with snap, 44 × 44 px targets.
- Revised: **focus never lands under the sticky bars.** Group headings and tiles carry
  `scroll-margin-top: calc(var(--spacing-sticky) + 2.75rem + 0.75rem)` (header plus jump bar), so a
  heading reached from the jump bar and a tile reached by Tab are fully visible (WCAG 2.4.11). Where
  `ScrollChrome` compacts the chrome (windows under 40rem high, text at 112 % and up) the jump bar is
  `position: static`.
- Other orders in the sort control: "Nearest to my gate" (when a gate is set: the existing proximity
  groups) and "By terminal". "Suggested" is retired. Revised: a shared link with `?sort=suggested`
  opens in A–Z order (the URL parser maps it; it is not reported as a dropped filter).
- **No "Show more" in A–Z order**: every group renders. (The 6-then-3-then-24 cap of
  `outlet-directory.tsx` goes.) Revised: this reverses a round-13 decision made so that "a phone page
  is not a 10,000 px list" (`outlet-directory.tsx:52`): two columns of 114 tiles are roughly 12,000 px
  at 390 px, both terminals about twice that. The sticky A–Z bar is what makes the length usable;
  the owner confirms the trade (decision D-14).
- Revised: `content-visibility: auto` on the letter groups is a "should", used only if the
  long-task budget (S-T7) is not met without it. Groups range from 1 to over 20 tiles, so a fixed
  `contain-intrinsic-size: auto 40rem` is wrong for most of them; if used, set `--tile-rows` per group
  and compute the estimate from it, and test that a jump to a late letter lands exactly on its
  heading.

### 6.4 Filters and search (S-4)

All existing URL filters stay (query, kind, categories, cuisines, terminal, level, zone, halal, open
now, near gate, price). Layout:

| Control | Where | Spec |
|---|---|---|
| Search | Top of the rail (desktop) / top of the page (phone) | Existing field; placeholder "Search shops and restaurants, e.g. coffee, Bacha, duty free" |
| Kind | Above the grid | Segmented control "All · Shops · Dining" (services under All) with counts |
| Terminal | Above the grid | Revised: segmented "Both · T1 · T2", from `?t=` only, "Both" when the URL has none. Not from a terminal saved in the browser: the directory's static HTML lists both terminals, and narrowing it after hydration without input would remove half the tiles under the reader (a large layout shift). When the visitor has a saved flight or gate in one terminal, a chip "Your terminal: T1 · Show only T1" offers it as one tap |
| Category | Rail / filter sheet | Checkbox list with counts, ordered by count, largest first (Revised example: cafes 37, fashion 33, restaurants 25, …) |
| Zone, Open now, Halal, Near my gate, Price, Level | Rail / filter sheet | As today |
| Phone | — | "Filters ({n})" button opens the existing bottom sheet; Kind and Terminal stay inline |

A result count line ("114 places · 63 shops · 51 restaurants") is the polite status region; it updates
500 ms after a change (existing pattern). Empty result: the existing `EmptyState` with "Clear filters".

### 6.5 Outlet detail page (S-5)

`/[airport]/shop-dine/[outlet]` (8 curated outlets, `outlet-details.tsx`), redesigned on the new type:

- Top: the logo plate (3:2, 20rem wide from `md`, full width on phones) beside the `h1`
  (`type-display-lg`), category · terminal · zone, and the open status.
- A fact list (`dl`, uniform rows): Where, Level, Hours, Halal, Price, Side of security, each with
  "not published" when missing; "Show on floor plan" (primary) and "Save".
- Description, sources and provenance as today.
- "More in {category}": one row of up to 4 tiles (same tile, same size).

### 6.6 Coexistence (S-6)

- Dining uses the same tile (cuisine in the meta slot instead of category when present).
- Lounges (`[airport]/lounges/page.tsx`, `lounge-card.tsx`) use the tile's plate (typographic: none of
  the lounges has a usable Commons mark) with the extra fact slots of grid 7; they stay on their page.
- The network hub `/[lang]/shop-dine` keeps `SectionHub` (Stream A's page) and links to each
  terminal's directory.

### 6.7 Not built

No detail page for the 206 listing places: their tile opens the floor plan, which already has a
details card for every place. (Decision D-11 if the owner wants pages.)

---

## 7. Motion (Stream A foundation; Stream B board and directory)

### 7.1 Package and version (M-1)

- **`motion@14.14.0`, exact pin** (`"motion": "14.14.0"`), MIT. npm on 8 December 2026: the latest is
  **15.0.1** (published 4 December 2026, four days ago, a new major); the last 14.x is **14.14.0**
  (13 November 2026). Both declare `react` and `react-dom` `^18.0.0 || ^19.0.0` as peers, so both work
  with React 19.3. We take 14.14.0 because 15 is days old, changes the `motion/react` entry (its
  `motion` export now comes from `framer-motion/async`), and measured larger on our path (table below).
  Revisit 15.x in a later round.
- Revised: **one gateway.** Only files under `src/lib/motion/**` import from `motion/*`; everything
  else imports what it needs from `@/lib/motion` (which re-exports `m`, `AnimatePresence`,
  `LayoutGroup`, `RouteMotion`, `Reveal`, the tokens and `useSiteReducedMotion`). ESLint
  `no-restricted-imports` in `eslint.config.mjs`: forbid `framer-motion` and `motion` (and their
  subpaths) everywhere, with a `files: ['src/lib/motion/**']` override that allows `motion/react` and
  `motion/react-mini` only, and forbids the `motion` named export of `motion/react` (use `m`). The
  first draft's "forbid any motion import in a file without `'use client'`" needed a custom rule that
  nobody was assigned; with the gateway it is unnecessary (every gateway file that renders is
  `'use client'`, and the package has no `'use client'` banner of its own, so a Server Component
  importing it directly would also fail the build).
- Revised: `m` comes from `motion/react` (the shell row below, 5.6 KB with `LazyMotion` and
  `MotionConfig`). Not `import * as m from 'motion/react-m'`: bundled as a whole namespace it measured
  16.6 KB with the same shell (`lazy-shell.mjs` in the scratch bundles), and whether Turbopack
  tree-shakes member access on that namespace is unmeasured.

**Measured sizes** (esbuild 0.28.2 `--minify`, `react` external, gzip −9, in a scratch bundle; Turbopack
will differ by a few per cent, so every number below is re-measured with `scripts/qa/first-load-js.mjs`):

| What | 14.14.0 | 15.0.1 |
|---|---|---|
| `useAnimate` from `motion/react-mini` + `useInView` | 3.8 KB | 4.2 KB |
| `LazyMotion` + `MotionConfig` + `m` (shell, no features) | 5.6 KB | 6.9 KB |
| Shell + `domAnimation` + `AnimatePresence` + `useReducedMotion` | 34.3 KB | 38.8 KB |
| Shell + `domMax` (adds layout animation) + `LayoutGroup` | 50.5 KB | 56.3 KB |
| Full `motion` component | 47.8 KB | 55.0 KB |

### 7.2 Architecture (M-2)

Two tiers, so most routes pay about 4 KB and only two routes load features, after hydration.

1. **Site-wide scroll reveal: `<Reveal>`** (`src/lib/motion/reveal.tsx`, Stream A), a client component
   built on `useAnimate` from `motion/react-mini` (WAAPI, no `LazyMotion`) and one shared
   `IntersectionObserver`. It wraps server-rendered children (they stay Server Components).

   ```tsx
   <Reveal as="ul" stagger className="grid-uniform ...">{cards}</Reveal>   // children in turn
   <Reveal as="section">{...}</Reveal>                                     // the block as one
   ```

   Behaviour, in order:
   - Server HTML: `data-reveal` only. **No inline style, no hidden state, ever.**
   - Revised: on mount (`useEffect`): if `data-reveal="done"` is already set (a route kept by
     `<Activity>` and shown again re-runs its effects) → stop. If reduced motion (either setting) →
     mark done, stop. Otherwise register with the shared observer. The decision to hide is taken in the
     observer's **first callback** for that element, from the entry's own numbers, never from
     `getBoundingClientRect()` in a layout effect (24 reveals on the home page measuring and then
     writing styles one after another would thrash layout during hydration): if
     `entry.boundingClientRect.top >= window.innerHeight` (wholly below the viewport) set the targets
     to `opacity: 0; transform: translateY(24px)`; otherwise (any part in view, or above) mark done and
     stop. The first draft hid anything whose top was below 90 % of the viewport height, which would
     have blanked blocks already peeking into the bottom tenth of the first screen at hydration,
     against M-5 rule 1 and test M-T2. Inside `.on-media` (text over photographs or midnight bands)
     only the transform is set: **text over media never fades**.
   - When 12 % of it enters the viewport: animate to `opacity: 1; transform: none`, 700 ms,
     `EASE_OUT`, stagger 60 ms with the sixth and later children sharing the sixth's delay; then remove
     the inline styles and set `data-reveal="done"`.
   - It completes at once on `focusin` inside a hidden target (keyboard focus never lands on something
     invisible), on `beforeprint`, and if reduced motion switches on mid-way.
   - Revised: every path that hides has a path that shows: if `animate()` throws or its promise
     rejects, the inline styles are removed at once; on unmount the inline styles are removed.
   - `@media print { [data-reveal] { opacity: 1 !important; transform: none !important } }`.

2. **Interactive motion: `<RouteMotion features="animation" | "layout">`** (`src/lib/motion/route-motion.tsx`,
   Stream A builds it, Stream B uses it on the board and the directory only):

   ```tsx
   'use client'
   const loadAnimation = () => import('./features-animation').then((m) => m.default) // export default domAnimation
   const loadLayout = () => import('./features-layout').then((m) => m.default)       // export default domMax
   export function RouteMotion({ features, children }) {
     const reduced = useSiteReducedMotion() // OS setting OR html[data-motion=reduce|reduced]; server snapshot: true
     return (
       <LazyMotion strict features={features === 'layout' ? loadLayout : loadAnimation}>
         <MotionConfig reducedMotion={reduced ? 'always' : 'never'} transition={reduced ? { duration: 0 } : undefined}>
           {children}
         </MotionConfig>
       </LazyMotion>
     )
   }
   ```

   - `strict` makes any `motion.*` component throw; only `m.*` is used.
   - Features load in a separate chunk after hydration, so they are not first-load JavaScript. Until they
     arrive, `m` elements render as plain elements (static), which is the correct fallback.
     Revised: `AnimatePresence` removes leaving children at once when no child registered an exit
     animation, so a filter change before the chunk arrives (or after it failed to load) still updates
     the list; M-T12 checks it with the chunk blocked. The loaders should wait for the browser to be
     idle (`requestIdleCallback`, 2 s timeout, `setTimeout` fallback) before `import()`, so the 29 KB
     (`domAnimation`) or 45 KB (`domMax`) chunk does not compete with the feed request and the first
     rows.
   - `reducedMotion: 'always'` alone still lets opacity run in Motion; the `duration: 0` transition makes
     everything instant, matching the CSS system (design-system 7.1 rule 7).
   - **No `initial` hidden state on any server-rendered `m` element.** Use `initial={false}` on first
     render; entry animations are only for elements created after a user action or a page append.

3. **Reduced-motion store**: `src/lib/motion/use-site-reduced-motion.ts` (moved from
   `map/use-reduced-motion.ts`, which re-exports it): `useSyncExternalStore` over
   `matchMedia('(prefers-reduced-motion: reduce)')` and a `MutationObserver` on `data-motion`; server
   snapshot `true`.

4. **Tokens** (`src/lib/motion/tokens.ts`, mirrors the CSS tokens):
   `EASE_OUT = [0.22, 1, 0.36, 1]`, `EASE_SETTLE = [0.16, 1, 0.3, 1]`, `DUR = { fast: 0.14, base: 0.24,
   slow: 0.42, reveal: 0.7 }`, `RISE = 24` (px), `STAGGER = 0.06`, `LIST_STAGGER = 0.03`,
   `SPRING_LAYOUT = { type: 'spring', stiffness: 380, damping: 38 }`.

### 7.3 Budgets (M-3)

Stream A measures **before any change** (step A0) and after, per route, with
`node scripts/qa/first-load-js.mjs <distDir>` (gzip −9), and records both tables in the fix log.
Round-13 baseline from the code map: shared 128.7 KB; home 199.6; journey 224.7; map 209.8; board
204.7; shop-dine 202.0; content pages 166–171 (27 of 48 routes over the 170 KB E-03 budget); CSS 40.3 KB.

| Budget | Limit |
|---|---|
| Any route, first-load JS | ≤ its round-13 baseline **+ 6 KB** (Reveal + mini + `AlertTimeState`) |
| Board and shop-dine routes, first-load JS | ≤ baseline **+ 16 KB** (adds the `RouteMotion` shell, about 6 KB, `AnimatePresence` and `LayoutGroup`, about 4 KB, `Reveal`, and the new row and tile code, offset by the removed `useArrivedRows`, table and show-more code) |
| Async motion features | `domAnimation` chunk only on the board; `domMax` chunk only on shop-dine; ≤ 52 KB gzip each; requested after hydration (check the network log) |
| No route | crosses 250 KB (E-03 home budget) |
| Content pages, E-03's 170 KB | Reported, not gated, as in round 13 ("partly met", 27 of 48 routes over). The reveal's ~4 KB will move some of the 21 routes now at or under 170 KB over it: list each one in the fix log with its before and after size (decision D-13) |
| First-load CSS | ≤ 40.3 KB (the reveal style-query block, `rule-gold`, `draw-in`, `reveal-rule`, `arrive-flip` and the mono and serif tokens leave) |
| Fonts | exactly one font file on any page: Inter, 43 KB (± 2 KB after the coverage union); no Fraunces, Hanken or Geist request |

### 7.4 Choreography (M-4)

Only `opacity` and `transform` animate (plus the existing `clip-path` and `stroke-dashoffset` CSS
pieces). Durations and easings are the tokens above.

| Page | What moves | How | Trigger | Tech |
|---|---|---|---|---|
| Every page | Sections and card grids below the fold | Fade 0 → 1 and rise 24 px, 700 ms, ease-out; grids stagger 60 ms (cap at 6) | Enters view, once | `Reveal` |
| Every page | Cards and tiles on hover / press | Lift 2 px, shadow to `md`, 240 ms / scale 0.98, 140 ms | Pointer | CSS (`motion-ok`) |
| Every page | Action links | Chevron moves 2 px right, 140 ms | Hover, focus | CSS (`motion-ok`) |
| Home | Hero photograph | Existing settle and clip/drift; **plus** as the hero scrolls out, the picture scales 1 → 1.06 and the hero words move up 32 px (transform only, text stays opaque). Revised: `animation-range: exit 0% exit 100%`, `animation-fill-mode: both`, keyframe 0 % the identity, so at scroll 0 (the hero not yet exiting; the alert strip and banner sit above it) nothing is transformed; only inside the `motion-ok` variant (both settings), because zeroed duration tokens do not stop a scroll-driven animation | Scroll (view timeline) | CSS `animation-timeline: view()`; static where unsupported |
| Home | Quick actions, board preview, Discover Malaysia, gateways, stats, shop showcase, concierge examples | Reveal with stagger; card photographs inside a reveal scale 1.06 → 1 and fade up from midnight over 1.1 s (replaces `reveal-photo`) | Enters view | `Reveal photo` |
| Airport overview | At a glance, Explore, services, contacts, notices rows | Reveal stagger (notices rise 16 px) | Enters view | `Reveal` |
| Flights board | First rows | None (they are the first screen) | — | — |
| Flights board | Rows appended by scrolling or "Show 30 more" | The first 8 rows of the page fade in and rise 12 px, 240 ms, 30 ms apart; the rest appear at once | Append | `m.li` + `AnimatePresence` (`domAnimation`) |
| Flights board | Filter, direction or search change | Revised: no exit animation: the new list replaces the old at once and its first 12 rows fade in (opacity only, 160 ms, 15 ms apart). The first draft's `popLayout` exit would have laid up to 30 absolutely positioned leaving rows over the arriving ones (and over sticky dividers) for 120 ms | User input | `m.li` `initial`/`animate` keyed by the filter key (`domAnimation`) |
| Flights board | A row whose status, time or gate changed on refresh | Revised: the new value fades in from 0.4 to 1 over 200 ms (no two values overlaid in a one-line, ellipsised cell); the row's background flashes the accent at 10 % to 0 over 1.2 s, once, `motion-ok` only | Refresh | `m.span` keyed on the value; CSS flash |
| Flights board | "{n} updates" pill | Drops 12 px and fades in, 240 ms; out 160 ms | Refresh with changes | `AnimatePresence` |
| Shops directory | Tiles when filters, kind, terminal or search change | Tiles that stay glide to their new place (spring 380/38); new tiles fade and scale 0.96 → 1, 200 ms; leaving tiles fade out 150 ms. Revised: layout animation only when the result has ≤ 48 tiles both before and after the change (counted over the whole directory; "the affected groups" was not testable); otherwise tiles are rendered without the `layout` prop (so Motion measures nothing) and the grid crossfades 160 ms | User input | `LayoutGroup`, `m.li layout="position"`, `AnimatePresence mode="popLayout"` (`domMax`) |
| Shops directory | Letter groups below the fold | Reveal stagger | Enters view | `Reveal` |
| Shops directory | A–Z jump | Smooth scroll to the group; instant under reduced motion | Click | `scrollIntoView` |
| Shops directory | Tile hover (pointer) | One-ink mark crossfades to colour, 240 ms | Hover, focus | CSS |
| Outlet page | "More in {category}" | Reveal stagger | Enters view | `Reveal` |
| Lounges, facilities, help, transit, parking, corporate, guides, news, notices | Card grids and sections below the fold | Reveal stagger | Enters view | `Reveal` |
| Alert strip | Nothing on load. "Ended" text swap: crossfade 200 ms (`motion-ok`; otherwise instant) | — | Clock | CSS |
| Menus, dialogs, sheets, popovers, concierge, maps, floor plans, transport sort | Unchanged | — | — | Existing CSS / WAAPI |

### 7.5 Hard rules (M-5)

1. **Nothing above the fold starts invisible.** No element in the first viewport has opacity below 1 or
   a transform from motion at first paint or after hydration. The `h1`, the hero words and the LCP
   element are never animated in. Revised: "first viewport" means any part of the element in the
   viewport when the reveal decides (the observer's first callback, 7.2), whatever the window height; an element
   that was visible, even by one pixel, is never hidden afterwards.
2. **No hidden state in HTML.** No server-rendered element carries an inline `opacity: 0` or transform.
   Without JavaScript every page is complete.
3. **No layout shift from motion.** Only transforms and opacity animate; heights never animate; lists
   never insert or remove rows on their own (section 5.6). Layout animations run only after user input.
4. **Reduced motion is static**: under the system setting or the site's "Reduce motion" setting,
   `Reveal` does nothing, `RouteMotion` sets zero durations, every CSS duration token is already 0, and
   no transform animation runs (`document.getAnimations()` finds none with transform keyframes).
   Revised: duration tokens do not stop scroll-driven animations (`animation-timeline: view()` or
   `scroll()` ignore durations), so every scroll-driven rule, the new hero scroll effect included,
   sits inside the `motion-ok` variant; every programmatic scroll (`scrollIntoView`, `scrollTo`) passes
   `behavior: 'auto'` under either setting; the board's row flash and the directory's colour crossfade
   are `motion-ok` only.
5. **Text over photographs never fades** (design-system 7.1 rule 2 keeps applying to media). On plain
   surfaces, text may fade in as part of a below-the-fold reveal: this relaxes round 10's "text never
   changes opacity" rule for solid surfaces only (decision D-4). Revised: it also relaxes
   design-system 7.1 rule 3 ("Nothing is hidden before it plays": a reveal that has not started holds
   its block below its place, fully visible). With the fade, content wholly below the fold is at
   opacity 0 until it is scrolled to, focused or printed. D-4 names both rules.
6. **Plays once.** A reveal never replays on scroll back; an appended board row never re-animates.
   Revised: nor when a route kept by `<Activity>` is shown again (Next.js keeps up to three previous
   routes mounted and hidden; their effects re-run when they are shown), nor after the board switches
   between its wide and stacked layouts.
7. **Everything degrades to static**: no `IntersectionObserver`, no WAAPI, a failed features chunk,
   print, or `prefers-reduced-motion` all give the final state.
8. **Short.** Nothing longer than 1.2 s except the existing hero drift and clip (which keep their Pause
   button). No new infinite animation.

### 7.6 Existing CSS animations (M-6)

| Keep (unchanged) | Change | Remove |
|---|---|---|
| `hero-settle`, `hero-drift`, `hero-video` and the Pause button; `route-draw`; `disclose`; `motion-ok:animate-live-ring`; `animate-typing-dot`; `bubble-in`; `unfurl`; `stagger-in` (menu); `answer-rise`; dialog, sheet and popover entrances; the focus-ring settle; `reveal-scope` **only** for the network map, the directory map figure and the coming-soon band (their marker and route sequences); the transport sort glide (WAAPI) | `reveal-group` (24 uses) → `<Reveal stagger>`; `reveal-photo` (9) → `<Reveal photo>`; `link-action` hover (chevron instead of gold underline) | `reveal-rule` (5), `draw-in` (2), `arrive-flip` (3) and `useArrivedRows` (`flight-board.tsx:382`), `rule-gold`, the `reveal-group` style-query block in globals.css (1879–1890, 1955–1965) once no `reveal-group` remains |

Design-system section 7 (rules, tokens, classes, "not animated on purpose") is rewritten by Stream A
in the integration step to match.

---

## 8. Logos and credits (Stream B)

### 8.1 Sources and licences (L-1)

Only Wikimedia Commons files tagged **PD-textlogo** or **PD-shape** are used. Files whose uploader
claims CC0 or CC BY-SA on someone else's logo are never used (licence laundering), nor are the five
doubtful brands (Costa Coffee, Guardian, PAUL, Royal Selangor, A&W). Every file also carries the
Commons "Trademarked" template: the marks remain trademarks.

Revised: what the tags mean, stated exactly. PD-textlogo and PD-shape say a mark is below the
threshold of originality **in the United States** (and, where Commons adds a country category such as
"TOO-Japan", in that country too). Commons itself warns that such files may still be protected by
copyright elsewhere; the United Kingdom's threshold, for one, is lower, and Malaysia's has not been
checked. So the credits say "public domain in the United States", not "public domain", and D-6 says
the risk is not zero. `fetch.mjs` records whether each file page carries the trademark template; the
credits treat every mark as a trademark whatever the record says.

**Airlines (18 of 21 usable).** File page: `https://commons.wikimedia.org/wiki/File:<title>`.

| IATA | Commons file | Tag | Note |
|---|---|---|---|
| AK | AirAsia New Logo.svg | PD-textlogo | current |
| D7 | AirAsia X Logo.svg | PD-textlogo | 2013 upload: check by eye |
| FY | Firefly Logo.svg | PD-textlogo | 2011 upload: check by eye |
| MY | Air Borneo Logo.png (4344 × 921) | PD-textlogo | PNG only: trace to SVG or ship a 2× PNG ≤ 20 KB |
| SQ | Singapore Airlines Logo.svg | PD-textlogo | wordmark only |
| TR | Scoot logo.svg | PD-textlogo | current |
| EK | Emirates logo.svg | PD-textlogo | current |
| QR | Qatar Airways logo.svg | PD-textlogo | wordmark only; strip stray Inkscape metadata |
| JL | Japan Airlines "JAL" Wordmark (2011).svg (curly opening quote in the title) | PD-textlogo | wordmark only |
| KL | KLM logo.svg | PD-textlogo | current |
| NH | All Nippon Airways Logo.svg | PD-textlogo | current |
| TK | Turkish Airlines logo 2019.svg (use its compact 3.7:1 version on the board if available) | PD-textlogo | current |
| BA | British Airways 1997 wordmark.svg | PD-textlogo | not "British Airways.svg" (deletion request since July 2026) |
| KE | Korean Air 2025.svg | PD-textlogo | current |
| EY | Etihad-airways-logo.svg | PD-textlogo | current |
| AI | Air India 2023.svg | PD-textlogo | current |
| BI | Royal Brunei Airlines logo.svg | PD-shape | likely current |
| CI | China Airlines wordmark.svg | PD-textlogo | wordmark only |
| MH, OD, CX | none usable | — | typographic plate (section 5.3) |

**Shop and restaurant brands (35).** Burger King 2020.svg; McDonald's Golden Arches.svg;
KFC 2026 (wordmark).svg; Subway 2016 logo.svg; Dunkin' 2022.svg; Krispy Kreme logo.svg;
Jollibee 2011 wordmark.svg; Hard Rock Cafe Logo.svg; Starbucks-wordmark-green.svg; TCB&TL wordmark.svg;
Logo Illy.svg; % Arabica percent logo.svg; Zus Coffee white wordmark.svg; Tealive logo.svg;
Kopi Kenangan.svg; 7-Eleven logo 2021.svg; FamilyMart Logo (2016-).svg; WHSmith logo.svg;
Heinemann logo.svg; Sony logo.svg; Boss logo 2021.svg (PD-shape); Bulgari logo.svg; Coach New Logo.svg;
Michael Kors Logo.svg; Tory Burch logo.svg; Bath & Body Works logo.svg (PD-shape);
Victoria's Secret (logo, 2021).svg (curly apostrophe in the title); Dior Logo 2022.svg;
Lancôme logo.svg; Charles & Keith logo.svg; Logo Lacoste 2026.svg; Furla logo 2019.svg (PD-shape);
Giordano.svg; Ralph Lauren logo.svg; Charlotte Tilbury logo.svg. All PD-textlogo unless marked. They
cover 67 of 196 branded outlets; Eraman (Malaysia Airports' own duty-free brand) and most local brands
have no mark and get the typographic tile.

### 8.2 Asset pipeline (L-2)

| Step | Script / file | What it does |
|---|---|---|
| 1 | `scripts/logos/sources.json` | The two lists above: id, kind (`airline`/`brand`), IATA or brand slug, Commons title, owner |
| 2 | `scripts/logos/fetch.mjs` | Commons API `action=query&prop=imageinfo&iiprop=url\|size\|sha1\|extmetadata` per title. Revised: the User-Agent is descriptive, as Wikimedia's policy asks of scripts, and names the tool and the project's public "About this prototype" URL, never a person or an e-mail address (`MalaysiaAirportsConceptLogoFetch/1.0 (+{site}/en/about-this-prototype)`); the designer's study was rate-limited (HTTP 429) without one. One request every 3 s; honours 429 and `Retry-After`. Refuses any file whose licence template is not PD-textlogo or PD-shape. Checks the downloaded bytes against the API's SHA-1. Saves originals to a git-ignored `scripts/logos/raw/` and writes `scripts/logos/fetched.json` (URL, size, SHA-1, tags, trademark template present, upload date, retrieved date) |
| 3 | `scripts/logos/build.mjs` | (a) **Sanitise**: reject the file if it has `<script>`, `on*` attributes, `<foreignObject>`, `<image>`, `<!DOCTYPE`/`<!ENTITY`, or any external `href`/`url()`; drop `<metadata>`, `sodipodi:*`, `inkscape:*`. (b) **Trim**: load it in Playwright Chromium, read the drawn bounding box (`getBBox()` of the root content), set `viewBox` to it plus 1 %. (c) **SVGO 4.1.0** (`preset-default`, keep `viewBox`, `removeDimensions`). (d) Revised: write `src/assets/logos/airlines/{iata}.svg` or `src/assets/logos/brands/{slug}.svg` (no hash in the name: Next.js adds one). (e) Write `src/content/logos.generated.ts`, which statically imports each file (`import ak from '@/assets/logos/airlines/ak.svg'`) and records ratio and byte size beside it. Static imports are served from `/_next/static/media/` with an immutable cache, as `art/mahb-logo.tsx` already does; the first draft's `public/logos/` with a hand-made `Cache-Control` rule is dropped (the installed docs: `public/` is served with `max-age=0`). It also means Stream B never edits `next.config.ts` |
| 4 | `src/content/logos.ts` | Typed, zod-validated manifest joining the generated metrics with authored fields: `id`, `kind`, `iata?`, `brand`, `owner`, `file`, `commonsTitle`, `commonsUrl`, `licence: 'PD-textlogo' \| 'PD-shape'`, `retrieved` (ISO date), `wordmarkOnly`, `current: 'yes' \| 'check'`, `mono` (one ink allowed), `ratio` |
| 5 | `src/content/brand-marks.ts` | Maps each directory place to a brand id (by name, with the spelling variants the logo study grouped: Eraman's six names, Heinemann variants, McDonald's/McCafé, CBTL/Coffee Bean, WH Smith/WHSmith, 7-Eleven/7Eleven) |
| 6 | `src/content/logos.test.ts` | Every manifest file exists under `src/assets/logos/` (Revised), is ≤ 6 KB (MY's PNG ≤ 20 KB), has a trimmed `viewBox` whose ratio matches `ratio` ± 2 %, contains none of the rejected constructs, has an allowed licence and a credit line; every `DEMO_AIRLINES` code has a mark or is in the typographic list; every brand id in `brand-marks.ts` exists |

`svgo@4.1.0` is added as an exact devDependency by Stream A in step A0 (one `package.json` edit for the
whole round). SVG is never inlined with `dangerouslySetInnerHTML`; marks are `<img>` or CSS masks of the
static file. `next/image` is not used for SVG (it would be unoptimised anyway).

Revised: why sanitising is the real guard. An SVG shown through `<img>` or a CSS mask cannot run
script, but anyone can open its URL directly, and then it is a document on this origin. The site's
CSP allows `'unsafe-inline'` scripts (`src/lib/seo/security-headers.ts`, needed for the prerendered
pages), so it would not stop an inline `<script>` in an SVG opened that way. The build step's reject
list (a) is therefore a must, and `logos.test.ts` re-checks every shipped file against it. The client
bundle carries only the manifest's small `{src, width, height}` objects (18 airlines for the board, 35
brands for the directory; measure the chunk in B9).

### 8.3 Credits (L-3)

A new section "Airline and shop logos" / "Logo syarikat penerbangan dan kedai" on `/[lang]/credits`,
generated from the manifest, after the photographs. Keys go in `src/lib/i18n/features/credits.ts`.

Intro, English:

> Airline and shop logos are trademarks of their owners. They are shown only to identify each airline
> or outlet, and do not suggest endorsement by, or any link with, the owners or Malaysia Airports. The
> files come from Wikimedia Commons, where they are marked public domain in the United States because
> they are too simple to be protected by copyright there (Commons tags PD-textlogo or PD-shape); they
> may be protected in other countries. They remain trademarks of their owners. We trimmed and resized
> them, and shop logos are shown in one ink colour.

Intro, Malay (draft pending a native editor):

> Logo syarikat penerbangan dan kedai ialah tanda dagangan pemiliknya. Logo ini dipaparkan hanya untuk
> mengenal pasti setiap syarikat penerbangan atau premis, dan tidak membayangkan sokongan daripada,
> atau sebarang kaitan dengan, pemiliknya atau Malaysia Airports. Fail-fail ini diperoleh daripada
> Wikimedia Commons, yang menandakannya sebagai domain awam di Amerika Syarikat kerana reka bentuknya
> terlalu ringkas untuk dilindungi hak cipta di sana (tag Commons PD-textlogo atau PD-shape); logo ini
> mungkin dilindungi di negara lain. Logo ini kekal sebagai tanda dagangan pemiliknya. Kami memangkas
> dan mengubah saiznya, dan logo kedai dipaparkan dalam satu warna dakwat.

One line per mark:

- en: "{Brand}: trademark of {owner}. File:{title}, Wikimedia Commons ({file page link}). Public domain
  in the United States ({tag}). Retrieved {date}. Trimmed and resized{, shown in one ink}." (Revised:
  "in the United States" added, as in the intro.)
- ms: "{Jenama}: tanda dagangan {pemilik}. File:{tajuk}, Wikimedia Commons ({pautan}). Domain awam
  di Amerika Syarikat ({tag}). Diambil pada {tarikh}. Dipangkas dan diubah saiz{, dipaparkan dalam satu
  warna dakwat}."

Also on the credits page: "Typeface: Inter, © The Inter Project Authors, SIL Open Font License 1.1.
Apple devices show their own system font, San Francisco, which this site does not supply." / "Fon:
Inter, © The Inter Project Authors, Lesen Fon Terbuka SIL 1.1. Peranti Apple memaparkan fon sistemnya
sendiri, San Francisco, yang tidak dibekalkan oleh laman ini."

**Trademark line** in the footer, after the existing Malaysia Airports line (Stream A, main
dictionaries): "Airline and shop logos are trademarks of their owners, shown only to identify them." /
"Logo syarikat penerbangan dan kedai ialah tanda dagangan pemiliknya, dipaparkan hanya untuk mengenal
pasti."

### 8.4 Optical sizing (L-4)

`src/lib/logos/fit.ts`, a pure, unit-tested function:

```ts
/** Size a mark of aspect `ratio` (width / height) inside a box so a 1:1 disc and a 10:1 wordmark look equally heavy. */
export function fitLogo(ratio: number, box: Box) {
  const { w: bw, h: bh, k, maxW, maxH, minH } = box
  const side = k * bh                              // a 1:1 mark is a k × box-height square (equal area)
  let w = side * Math.sqrt(ratio), h = side / Math.sqrt(ratio)
  if (h < minH) { h = minH; w = h * ratio }        // wide wordmarks are kept legible …
  if (w > maxW * bw) { w = maxW * bw; h = w / ratio } // … up to the box's usable width
  if (h > maxH * bh) { h = maxH * bh; w = h * ratio }
  return h < minH ? null : { w, h }                // null → typographic plate in this box
}

export const BOXES = {
  boardStacked: { w: 112, h: 22, k: 0.8, maxW: 0.92, maxH: 0.82, minH: 8 },
  boardWide:    { w: 120, h: 36, k: 0.7, maxW: 0.9,  maxH: 0.78, minH: 9 },
  tile:         { w: 150, h: 100, k: 0.42, maxW: 0.72, maxH: 0.5, minH: 10 }, // 3:2 at its minimum width
  outletPage:   { w: 320, h: 213, k: 0.42, maxW: 0.72, maxH: 0.5, minH: 14 },
} as const
```

With these starting values: a 1:1 disc is 18 px tall on the phone board, 25 px on the wide board and
42 px in a tile; Singapore Airlines' 9.8:1 wordmark is 78 × 8 px on the phone board and 88 × 9 px wide;
in a tile, marks wider than about 10.8:1 (The Coffee Bean & Tea Leaf 20:1, Charles & Keith 15:1, Ralph
Lauren 13.8:1) return `null` and use the typographic plate. Each mark's width as a percentage of its box
is computed once and rendered as `width: {pct}%` (height auto), since every box keeps its proportions.
The constants are a starting point: tune them by eye on a contact sheet of all 53 marks in all four
boxes (Stream B attaches it to the fix log).

---

## 9. Build plan

### 9.1 Two streams, disjoint files

**Stream A: type, ornaments, alert strip, motion foundation, site-wide motion, proportion.**
Owns: `package.json`, `package-lock.json`; `src/fonts/**`; `src/app/globals.css`;
`src/app/[lang]/layout.tsx`; `src/lib/i18n/en.ts`, `ms.ts` (main dictionaries); `src/content/types.ts`,
`values.ts`, `notices.ts` and their tests; `src/lib/motion/**` (new); `src/components/alerts/**`
(new); `src/components/shell/**`, `common/**`, `ui/**`, `home/**`, `airport/**`, `coming-soon/**`,
`corporate/**`, `guides/**`, `facilities/**`, `parking/**`, `transport/**`, `help/**`, `map/**`,
`design-system/**`, `platform/**`; `src/components/flights/my-journey.tsx` (grid 19 only);
`src/app/[lang]/**` pages except those listed for B; `scripts/design-tokens.mjs`,
`scripts/qa/type-sizes.mjs`; `docs/design/design-system.md`, `docs/design/direction.md`;
new e2e specs `round14-type`, `round14-alert`, `round14-proportion`, `round14-motion`.
Revised: also `next.config.ts`, `eslint.config.mjs`, `scripts/fonts/**` (new) and everything else not
listed under B (see the rule below).

**Stream B: flights board, shops directory, lounges, logos, credits.**
Owns: `src/components/flights/**` except `my-journey.tsx`; `src/lib/providers/**` (only if the board
needs it); `src/components/commerce/**`; `src/app/[lang]/[airport]/flights/**`,
`src/app/[lang]/[airport]/shop-dine/**`, `src/app/[lang]/[airport]/lounges/**`,
`src/app/[lang]/credits/**`; `src/lib/i18n/features/flights.ts`, `commerce.ts`, `credits.ts`;
`src/content/logos.ts`, `logos.generated.ts`, `brand-marks.ts`, `logos.test.ts`;
`src/lib/logos/**`; Revised: `src/assets/logos/**` (not `public/logos/**`); `scripts/logos/**`; e2e
`flights.spec`, `flight-round5.spec` (including its type-size test at `:239`, which A's scale may
affect; B fixes it) and `commerce.spec`, whole files; `e2e/support/round14-b.ts` (new); new e2e
`round14-board`, `round14-directory`, `round14-logos`.

Revised: **the rule that makes the lists disjoint.** Stream A owns every path not listed under
Stream B. The first draft left `src/components/search/**`, `concierge/**`, `art/**`, `src/lib/**`
outside motion, i18n features and providers, `src/content/index.ts`, `eslint.config.mjs`,
`e2e/support/**` and the network pages `src/app/[lang]/flights/**` unassigned, and it split five
existing e2e files by line (`screens-round13.spec`, `polish2-round10.spec`, `access-round6.spec`,
`trust.spec`, `smoke.spec`), which is not disjoint. Those five files are now Stream A's. When B's
change breaks a test in one of them, B writes the replacement test in its own new spec, lists the old
test's file and line in `round14-b.md` as an expected failure until A7, and A deletes or rewrites the
old test in A7. `next.config.ts` is Stream A's (A3 adds `MA_DEMO_ALERT`); B no longer needs it because
logos are static imports (8.2).

### 9.2 Shared things and how conflicts are avoided

- **`globals.css` and the main dictionaries are Stream A's only.** Stream A adds, in its first commit
  (A1), every token Stream B needs, so B never edits globals.css:
  `--spacing-row-board: 4rem`, `--spacing-row-board-stacked: 5.75rem`, `--spacing-board-divider: 2.25rem`,
  `--size-mark-board: 7rem 1.375rem` and `--size-mark-board-lg: 7.5rem 2.25rem` (as separate `-w`/`-h`
  tokens), `--size-tile-min: 10.5rem`, the `grid-uniform`, `slot-1/2/3`, `clamp-1/2/3` (Revised) and
  `card-uniform` utilities, the new `link-action`, and the motion CSS tokens. Revised: also
  `--color-logo-plate` (white in every theme, the board's and tiles' plate; the first draft used it in
  5.3 without listing it), `--row-h` defaults for the board's three layouts, and the forced-colours
  rule for one-ink masks (6.2). Stream B uses Tailwind utilities and these tokens only.
- **Feature dictionaries per stream.** B adds new board strings under `flightPages.board.*` in
  `features/flights.ts` (not the main dictionary's `flights.board.*`), directory strings in
  `features/commerce.ts`, credit strings in `features/credits.ts`. Main-dictionary keys B stops using
  are deleted by A in the integration step.
- **`package.json`**: A0 installs `motion@14.14.0` and `svgo@4.1.0` (both exact) before B starts.
- **`src/lib/motion/**`**: A writes it in A4; B imports `RouteMotion`, `Reveal`, the tokens and the
  reduced-motion hook and does not edit them (requests go to A).
- **Public props stay stable**: `FlightBoard`, `FlightBoardExplorer`, `OutletDirectory`, `OutletCard`
  (or its replacement re-exported under the same name) keep the props A's pages pass. If one must
  change, B lists the call sites for A in the shared checklist. Revised: the full list of exports used
  outside B's files is in 5.10.
- Revised: **motion imports** go through `@/lib/motion` only (7.1); B never imports `motion/*`.
- **`font-mono` clean-up** is split by ownership (section 2.7); the guard test is enabled only after both
  streams merge.
- **Docs**: B writes its measurements and decisions in `docs/qa/fixes/round14-b.md`; A writes
  `docs/qa/fixes/round14-a.md` and folds both into `design-system.md` in the integration step.

### 9.3 Order inside each stream

**Stream A**

| Step | Work | Lands before |
|---|---|---|
| A0 | Clean build of HEAD; record baselines: first-load JS per route, CSS, fonts, CLS (`scripts/qa/layout-shift.mjs`), type sizes, axe on the section-10 pages, Lighthouse on the 6 `lighthouserc.json` URLs. Install `motion@14.14.0`, `svgo@4.1.0` | B starts |
| A1 | Inter subset, `src/fonts/index.ts`, family tokens, the scale, `link-action`, buttons, every token for B; `--font-mono` → sans tabular | B's row and tile work |
| A2 | Remove every ornament (2.6); Fraunces call sites; `font-mono` in A's files | — |
| A3 | Alert strip: schema, `stripAlerts`, demo notice, `MA_DEMO_ALERT` in `next.config.ts`, `AlertStrip`, `AlertTimeState`, notices page demo panel, open critical notices and `:target`, home strip de-duplication, about-this-prototype row, footer trademark line, token pairs | — |
| A4 | `src/lib/motion/**`: store, tokens, `Reveal`, `RouteMotion`, feature modules, ESLint rules | B's motion work (B4, B6) |
| A5 | Replace `reveal-group` / `reveal-photo` with `Reveal` across A's pages; home hero scroll effect; remove dead CSS | — |
| A6 | Proportion: utilities, then grids 1–6, 9–16 (P1), then 17–20 (P2) | — |
| A7 | Integration (with B merged): guard test on, delete `--font-mono`/serif tokens and unused keys, design-system.md and direction.md, the design-system page specimens, full measurements and tests | Review |

**Stream B**

| Step | Work |
|---|---|
| B0 | Logo pipeline (8.2), contact sheet, `fitLogo`, plate names (5.3), tests |
| B1 | `AirlineMark` replacing `AirlineBadge` |
| B2 | Board row: one DOM row, the two layouts, heights, status, codeshares; remove the table and `useArrivedRows` |
| B3 | Seamless scroll: anchored day range, pages of 30, sentinel (append only below the viewport), "Show 30 more", skip link, earlier/tomorrow buttons, quiet-night rule, dividers, frozen order and the floating refresh pill, hash return, announcements, `?date` |
| B4 | Board motion with `RouteMotion features="animation"` |
| B5 | Directory: tile, typographic plate, A–Z groups and jump bar, filters layout, sort, lounges |
| B6 | Directory motion with `RouteMotion features="layout"` |
| B7 | Outlet detail page |
| B8 | Credits section; footer line request to A |
| B9 | Update and add e2e and unit tests; measurements for B's routes in `round14-b.md` |

---

## 10. Acceptance tests

Run against `next build && next start` (production), Chromium unless stated, at 390 × 844 and
1440 × 900, in `en` and `ms`, light theme unless stated. "Listed pages": `/en`, `/ms`, `/en/kul`,
`/en/pen`, `/en/kul/flights`, `/ms/kul/flights`, `/en/kul/shop-dine`, `/ms/kul/shop-dine`, one curated
outlet page, `/en/kul/lounges`, `/en/kul/facilities`, `/en/kul/parking`, `/en/kul/transit`,
`/en/help`, `/en/corporate/leadership`, `/en/guides`, `/en/notices`, `/en/credits`,
`/en/about-this-prototype`.

### 10.1 Typography

| ID | Check |
|---|---|
| T-T1 | Computed `font-family` of `body` starts with `-apple-system, BlinkMacSystemFont`; on Chromium/Linux `document.fonts` reports Inter `loaded` and a canvas measurement of "Kota Kinabalu" at 17 px 600 matches Inter's width ± 1 px |
| T-T2 | Network log on every listed page: exactly one font file, the Inter woff2, preloaded once; no request for Fraunces, Hanken or Geist |
| T-T3 | `coverage.test.ts` passes (every content and dictionary character is in the subset or allowlisted) |
| T-T4 | A-14: `scripts/qa/type-sizes.mjs` reports no page over 8 distinct sizes at 390 or 1440; the three existing type-size e2e tests pass |
| T-T5 | No text element on the listed pages computes below 12 px; body paragraphs compute to 17 px (Revised: "body paragraphs" = elements with `type-body`, and `<p>` in `main` with no `type-*` utility of their own); the concept banner text computes to 14 px |
| T-T6 | `design-guards.test.ts` passes (no ornament, serif or mono class under `src/`) |
| T-T7 | E2e on the listed pages: no element ≤ 40 × 2 px with a gold background, no rotated gold square, no gold left border; the concept banner text equals the dictionary strings exactly in both languages. Revised: also no `::after` with a gold background on the current navigation item (computed style of the pseudo-element), and no eyebrow or footer column title with a gold computed `color` |
| T-T8 | CLS from fonts: with the font delayed 3 s (route interception), CLS ≤ 0.01 on `/en` and `/en/kul/flights` |
| T-T9 | Revised (new): the subset script's output check passes and `inter-coverage.json` carries name IDs 0, 13 and 14 naming the SIL Open Font License 1.1; `src/fonts/OFL-Inter.txt` exists |

### 10.2 Alert strip

| ID | Check |
|---|---|
| A-T1 | Revised: with `MA_DEMO_ALERT` unset (default on), the server HTML (fetch with JavaScript off) of every sitemap page contains `[data-alert-strip]` before `[data-site-header]` and after the skip link, with `aria-label` "Critical alerts" / "Amaran kritikal" |
| A-T2 | The strip has no `role="alert"`, `role="status"` or `aria-live`, and no descendant with them |
| A-T3 | The demo alert shows "Example only" first and the demo tag. Revised: with `vi.stubEnv('MA_DEMO_ALERT', 'off')` a unit test finds `DEMO_ALERTS` empty and `AlertStrip` rendering nothing; an optional CI job builds with `MA_DEMO_ALERT=off` and checks no page has `[data-alert-strip]` and the notices page has no example panel. E2e tests that need the "no alert" geometry hide the strip with a style injected before navigation (`[data-alert-strip]{display:none}`), which is equivalent for layout because the strip is a plain block at the top |
| A-T4 | "Details" goes to `/en/notices#demo-critical-alert`; the target exists, is in view, not under the sticky header, and shows the `:target` ring. Revised: the target is the example panel, with its Demo tag and body visible without any click; a unit test renders `NoticeList` with a critical fixture and finds its `<details>` `open` |
| A-T5 | Tab order from the top: skip link, Details, concept banner link, header logo |
| A-T6 | Revised: the strip text has no `line-clamp` and no ellipsis at any width; the demo alert is one line at 1440 (≤ 44 px) and at most two lines at 390 in both languages at 100 % text; at 200 % zoom (195 px CSS viewport) and at 125 % text the whole text, the Demo tag and "Details" are visible with no horizontal scroll; CLS ≤ 0.01 on `/en` with 4× CPU (`shell.spec.ts:572` passes unchanged) |
| A-T7 | Revised: the content has no critical notice with a `validTo`, so this is a unit test (Vitest, jsdom) of `AlertTimeState` with the time store stubbed after `validTo`: the text becomes "Ended …", both texts stay in the DOM in one grid cell with the inactive one `visibility: hidden` and `aria-hidden`. The height check is e2e on the design-system page's strip specimens ("active" and "ended", both rendered from one fixture): equal ±0 px at 390 and 1440 |
| A-T8 | Unit: `stripAlerts` picks only critical notices, drops those ended before the build time, keeps those starting later (Revised: whatever the start), keeps all when the build time is NaN, orders by `updatedAt`; zod rejects a critical notice without `stripText` in both languages or over 110 characters; `DEMO_ALERTS` is not reachable from `getNotices()` (so the concierge and search never see it) |
| A-T9 | Contrast pairs pass in `scripts/design-tokens.mjs` (light, dark, both high-contrast themes), Revised: the focus ring on `critical-bg` at ≥ 3:1 included; axe 0 on the listed pages with the strip present |
| A-T10 | Revised: unit test (the demo alert never reaches the home strip, so an e2e check would pass trivially): `pickHeadlineNotice` given a critical notice that is also in `stripAlerts` returns another notice or none |
| A-T11 | Revised (new): on `/en/notices` and `/ms/notices`, the status card's counts and the severity filter do not include the demonstration alert (they equal the counts with `MA_DEMO_ALERT=off` in a unit test of the page's inputs) |
| A-T12 | Revised (new): the `next build` route table lists every route with the same marker (`○`, `◐`, `ƒ`) as the round-13 build; the strip makes no route dynamic |

### 10.3 Proportion

| ID | Check |
|---|---|
| P-T1 | `e2e/round14-proportion.spec.ts`: for every P1 grid in 4.4 (and P2 once built), all boxes have equal height ±1 px and equal width ±1 px, at 390 and 1440, en and ms (the code map's `measure.cjs` method, reduced motion on) |
| P-T2 | The same at the 125 % text setting: equal ±1 px (taller is fine) |
| P-T3 | Revised: at the default text size and spacing, no `slot-N` element in a listed grid is taller than its reservation (`clientHeight ≤ N × line-height + 1`), at 320, 390 and 1440 px, in both languages; every `clamp-N` element carries `data-clamp="listing"` (the test fails on one without it) |
| P-T4 | No `items-start` on any grid in 4.4; every listed grid has `grid-auto-rows: 1fr` |
| P-T5 | WCAG 1.4.12 (text spacing bookmarklet values injected): Revised: no `slot-N` element clips (computed `overflow` visible, no line clamp), boxes still equal within each grid; `clamp-N` text may clip, and each such card's link reaches the full text |
| P-T7 | Revised (new): essential values are never cut: in the listed grids and the board, no element whose text contains a time (`\d{1,2}:\d{2}`), a price (`RM`), an e-mail address (`@`) or a phone number has a computed line clamp or `text-overflow: ellipsis` with overflowing content, at 320, 390 and 1440 px and at 125 % text |
| P-T6 | A card's accessible name (or its heading's text) equals the full unclamped title |

### 10.4 Flights board

| ID | Check |
|---|---|
| F-T1 | Every `[data-flight-row]` on `/en/kul/flights` and `/ms/kul/flights`, departures and arrivals: 92 px ±0.5 at 320, 360 (Revised: added), 390 and 768, 64 px ±0.5 at 1024 and 1440; at 1024 no demo destination is truncated |
| F-T2 | At 125 % text, rows are equal ±0.5 px (115 / 80 px; Revised: three-line stacked rows at 390, not the narrow variant); at 200 % zoom (195 px CSS viewport) rows are the narrow variant and equal ±0.5 px. Revised: the test fails if any demo city is truncated at 390 px and 100 % text in either language, and logs those truncated at 320 px and at 125 % |
| F-T3 | Each flight id appears in exactly one row element (no duplicate copies) |
| F-T4 | Every row has an airline plate of identical size; 18 airlines show an `<img>` (Revised: from `/_next/static/media/`), MH/OD/CX show the typographic plate; every plate `alt=""`; each row link's name contains the airline name and the city shown as its visible text |
| F-T5 | Seamless scroll at a fixed clock (18 November 09:40, the suite's instant): 30 rows at first; scrolling to the end of the list renders 60 within 2 s without any click; the polite region says "Showing 60 of …"; continuing reaches the end of today, shows "Show tomorrow's departures" and the footer becomes visible in the viewport |
| F-T6 | Keyboard only: Tab to "Show 30 more", press Enter: +30 rows, focus stays on the button, the next Tab from the last old row reaches the first new row |
| F-T7 | CLS ≤ 0.01 measured with a `PerformanceObserver` over the whole F-T5 scroll (shifts within 500 ms of input excluded, as the metric does); also through two 30 s refreshes with changed statuses (clock advanced). Revised: also a one-step jump (`window.scrollTo` to the bottom, no input event): no rows are appended while the sentinel is in view, "Show 30 more" is visible, and CLS stays ≤ 0.01 |
| F-T8 | A refresh never changes the number of rows; an added or departed flight appears as the "updates" pill, and pressing it applies the change and announces once. Revised: a refresh never changes the order of the rendered rows or their hour groups (a flight delayed across the hour keeps its place and counts as an update), the first row's flight id is the same before and after a refresh, and the pill's appearance moves no row |
| F-T9 | Every hour divider is sticky and carries the demo label; in any scrolled view at 390 at least one demo label is visible (content-integrity-01) |
| F-T10 | `#mh2626-…` on load scrolls that row into view and focuses its link |
| F-T11 | URL: `?dir`, `?t`, `?q`, `?s`, Revised: `?date=` restore the same list after reload; a past or out-of-range `?date` opens today with the note |
| F-T12 | Performance at 4× CPU: no long task over 50 ms while adding a page; INP ≤ 200 ms for "Show 30 more" and for a status chip |
| F-T13 | Phones 390 × 844, `/en/kul/flights`: with no alert (Revised: strip hidden by injected style, A-T3) at least four complete rows above the phone bar (the round-13 rule); with the demo alert, at least three complete rows |
| F-T14 | Updated existing tests pass: `flights.spec.ts` (40-row cap → pages of 30; table → list), `flight-round5.spec.ts` night board, `screens-round13.spec.ts` one-line times, `access-round6.spec.ts:163`, `trust.spec.ts:136`, `smoke.spec.ts:251`; `polish2-round10.spec.ts:93` is replaced by "an appended row animates once and never replays after a layout switch". Revised: B writes the replacements for the tests in A's files in `round14-board.spec.ts`; A removes the old ones in A7 (9.1) |
| F-T15 | Revised (new): no typographic plate name overflows its plate (`scrollWidth ≤ clientWidth`) at 320, 390, 1024 and 1440 px, at 100 % and 125 % text |
| F-T16 | Revised (new): quiet night: at the suite's night instant (`scripts/qa/night-clock.cjs`), the first render of the default departures view includes tomorrow's flights under the "Tomorrow" divider, the list ends with the end-of-day block, and the footer is reachable; `flight-round5.spec.ts:141` passes |
| F-T17 | Revised (new): the board adds no region landmark per hour group (no named `section` or `role=region` inside the board); each divider is an `h3`; "Skip to the end of the list" moves focus to the block after the list; a row focused by Tab is not under the sticky header or divider |
| F-T18 | Revised (new): leaving the board by a client navigation and coming back (route kept by `<Activity>`): the same rows in the same order, and no row or reveal has a running animation |

### 10.5 Shops directory

| ID | Check |
|---|---|
| S-T1 | All tiles on `/en/kul/shop-dine` and `/ms/kul/shop-dine` have equal width and height ±1 px at 320, 390 and 1440 across the whole directory; Revised: at 125 % text, equal within each letter group (6.2) |
| S-T2 | Default order is A–Z with letter groups; the jump bar has a link for each letter with places and no focusable item for empty letters; following a link puts focus on that group's heading, Revised: fully below the sticky header and jump bar; no region landmark per letter |
| S-T3 | Every outlet whose brand has a manifest mark that fits the tile (`fitLogo(…, BOXES.tile)` not `null`) shows it (one ink, or colour where `mono: false`); every other outlet shows the typographic plate; the fix log states the count (at most the 67 branded outlets the logo study found); every plate image has `alt=""` and every tile's link name is "{name}, {category}, {terminal}…" |
| S-T4 | Each filter (kind, terminal, category, zone, open now, halal, search) changes the count line, writes the URL, and survives a reload; the count is announced once |
| S-T5 | Curated tiles go to their outlet page; listing tiles go to the floor plan with that place's details card open |
| S-T6 | Phones: 2 columns at 360 and 390; the filter sheet opens and closes with Escape; no horizontal page scroll at 320 |
| S-T7 | Filter changes with motion allowed: CLS ≤ 0.01 (user input excluded) and INP ≤ 200 ms at 4× CPU with all 114 T1 tiles |
| S-T8 | `commerce.spec.ts` updated (no "Show more" in A–Z; groups and counts); `commerce-view.test.ts` covers A–Z grouping, "#" group and brand-mark lookup |
| S-T9 | Revised (new): with `forcedColors: 'active'` emulated, every one-ink mark is visible (its pixels differ from the plate's), and so is the current-item underline in the header navigation |
| S-T10 | Revised (new): no status line wraps or is cut at 320, 390 and 1440 px in either language; `?sort=suggested` opens in A–Z order with no "dropped filter" note; with a terminal saved in the browser, the hydrated directory has the same tiles as its static HTML until the reader chooses |
| S-T11 | Revised (new): `/en/kul/shop-dine` at 4× CPU: no long task over 50 ms after hydration while idle, and Lighthouse mobile TBT ≤ 200 ms (median of 3) |

### 10.6 Motion

| ID | Check |
|---|---|
| M-T1 | `npm ls motion` shows exactly 14.14.0; no import of `framer-motion` or of the `motion` named export anywhere (`eslint` passes with the new rules). Revised: no file outside `src/lib/motion/**` imports `motion/*` (a lint fixture outside the folder that does is rejected) |
| M-T2 | **Nothing above the fold starts invisible**: on every listed page, after `load` + 100 ms and again at the first frame after hydration, every element intersecting the viewport with its own text has computed opacity 1 on itself and every ancestor, and no inline transform. Revised: also at 390 × 600 and 1440 × 700, so blocks just peeking in at the bottom of a short window are covered |
| M-T3 | Server HTML of every sitemap page contains no `style` attribute with `opacity:0` or `translate` from motion |
| M-T4 | With JavaScript disabled, every listed page shows all of its content (screenshot diff of a full-page capture against the JavaScript run with reduced motion: no blank regions) |
| M-T5 | Reduced motion, each source separately (context `reducedMotion: 'reduce'`; `ma:preferences:v1` with `reducedMotion: true`): after scrolling every listed page to the end, `document.getAnimations()` has none with `transform` or `opacity` keyframes started by Reveal or Motion, Revised: and none driven by a scroll or view timeline, and no `[data-reveal]` element has opacity < 1 |
| M-T6 | Motion allowed: scrolling a below-the-fold grid into view starts an animation on it that finishes within 1 s, and the grid ends at opacity 1 with no inline style |
| M-T7 | Print emulation after a partial scroll: every `[data-reveal]` is at opacity 1 |
| M-T8 | Focus moved by Tab into a not-yet-revealed block shows it at opacity 1 before the next frame |
| M-T9 | First-load JS per route within section 7.3; the `domAnimation` chunk is requested only on board routes and `domMax` only on shop-dine, both after `DOMContentLoaded`; CSS ≤ 40.3 KB |
| M-T10 | Text over media never fades: on `/en`, `/en/kul` and one network page, no element inside `.on-media` with text has an opacity animation (the round-10 check, kept) |
| M-T11 | Existing motion tests pass: `motion-round11.spec.ts` (video not attached under reduced motion, Pause, CLS, axe), `polish-round10.spec.ts:54` (map markers under reduced motion) |
| M-T12 | Revised (new): with the features chunks blocked (route abort), a board filter change and a directory filter change still update their lists, and no element is left below opacity 1 |
| M-T13 | Revised (new): on `/en` at scroll 0 with motion allowed, the hero picture and words have no transform (identity) after load; scrolling the hero out transforms them; under reduced motion they never transform |
| M-T14 | Revised (new): home → another page → back by client navigation: no element with `data-reveal="done"` has a running animation and none is below opacity 1 |

### 10.7 Logos and credits

| ID | Check |
|---|---|
| L-T1 | `logos.test.ts` passes (files, sizes, viewBox ratio, sanitisation, licence, credit, coverage of `DEMO_AIRLINES`) |
| L-T2 | `/en/credits` and `/ms/credits` list every mark in the manifest with its Commons file title, owner, tag and retrieved date, plus the Inter line |
| L-T3 | The footer shows the logo trademark line in both languages |
| L-T4 | Revised: logo URLs are under `/_next/static/media/` and their responses carry `Cache-Control: public, max-age=31536000, immutable` (set by Next.js) and `Content-Type: image/svg+xml`; nothing is served from `/logos/`; the CSP still passes (`img-src 'self'`) |
| L-T5 | Revised (new): the credits intro and every per-mark line say "public domain in the United States" / "domain awam di Amerika Syarikat"; no text calls the marks "registered" |

### 10.8 Whole site

| ID | Check |
|---|---|
| W-T1 | `tsc`, `eslint`, `vitest` all pass with 0 errors; the full Playwright suite passes in both projects. Revised: no existing test threshold is relaxed except F-T13's three rows with the demo alert and the replacements listed in F-T14; any other relaxation (body text at 17 px and the alert strip will lengthen first screens) is written in the fix log as a decision for the owner, not made silently |
| W-T2 | axe (WCAG 2.2 A and AA tags, `e2e/support/axe.ts`) 0 violations on every listed page at 390 and 1440, light and dark. Revised: run once with reduced motion (so `Reveal` hides nothing; axe skips text at opacity 0 and would otherwise never check the contrast of content below the fold) and once with motion allowed after scrolling to the end and waiting 1.5 s |
| W-T3 | CLS: every existing CLS test passes at its current threshold (`shell.spec.ts:572` ≤ 0.01, `access-round6:333`, `map.spec:253`, `polish-round5:156`, `concierge:188` ≤ 0.05, `flight-round5:164/255`, `motion-round11:273`); `scripts/qa/layout-shift.mjs` max ≤ 0.028 (round 13) |
| W-T4 | Lighthouse on the 6 `lighthouserc.json` URLs, 3 runs each: median performance and LCP not worse than round 13's report in `docs/qa/lighthouse-round13/` by more than 3 points / 150 ms; CLS ≤ 0.1; TBT ≤ 200 ms (the already failing perf ≥ 0.95 and LCP ≤ 2.5 s thresholds are reported, not gated) |
| W-T5 | Forced colours and high contrast: screenshots of the strip, a board row, a tile (Revised: one-ink mark visible) and a uniform card grid show boundaries and readable text |
| W-T6 | Reviewers' visual pass at 390 and 1440 in both languages and both themes: the 12 screens in `docs/design/redesign-preview/` are retaken as `round14-*.jpg` |

---

## 11. Risks and decisions for the owner

| # | Decision or risk | Default in this spec |
|---|---|---|
| D-1 | A demonstration critical alert sits at the top of every page so you can judge it. It takes about 44 px on desktop (Revised: 56 px on a 390 px phone, where the demo text is two lines; a longer real alert or a larger text size makes it taller, since it now wraps instead of being cut) and may read as alarming in a demo; on the board it costs the phone's first screen one row (F-T13). | On, clearly marked "Example only" and "Demo". Revised: the build variable `MA_DEMO_ALERT=off` turns it off without a code change |
| D-2 | Critical alerts cannot be hidden by visitors. | Not dismissible. Revised: if you want the demonstration (only) to be hideable, it can be done without a layout shift (an inline head script, like the theme script, hides it before first paint on later pages), at the cost of one more hashed inline script in the CSP |
| D-3 | Airline logos are in full colour on white plates; shop logos are one ink, with colour on hover. | As stated. Alternative: colour for shops too |
| D-4 | Content below the fold now fades in as well as rising (Apple-like). Round 10 had ruled that text never fades; we keep that rule for text over photographs only. Revised: this also gives up round 10's "nothing is hidden before it plays": below-the-fold content is invisible until scrolled to, focused or printed (it stays readable by screen readers and appears with JavaScript off). | Fade + rise on plain surfaces. Alternative: rise only, at full opacity, as today |
| D-5 | Malaysia Airlines, Batik Air and Cathay Pacific have no usable public logo, nor do Eraman and about 70 % of shops; they show their name in a matching tile. The home carrier is the most frequent row. | Typographic tiles until Malaysia Airports supplies brand files |
| D-6 | Logos are trademarks; Commons marks them public domain only under US copyright thresholds (Revised: some may be protected in Malaysia or elsewhere; the credits now say "in the United States"). Shown to identify, with a credit and no endorsement, the risk is low for a concept but not zero. | Use with credits |
| D-7 | Motion 14.14.0 rather than the brand-new 15.0.1. | 14.14.0 |
| D-8 | Apple devices show SF, which this environment cannot render, so tracking and wrapping on iPhone and Mac are unchecked. | Owner or a reviewer checks the home, board and directory on an iPhone and a Mac; tracking is one CSS block to adjust |
| D-9 | Inter (43 KB) is preloaded on Apple devices too, where SF is used instead. | Accept; a platform-specific preload is a later option |
| D-10 | Body text grows from 16 to 17 px and captions shrink from 13 to 12 px; pages get slightly longer. | As stated |
| D-11 | Shops without their own page open the floor plan rather than a store page. | Floor plan |
| D-12 | The board changes from a table to a list of rows for screen readers (each row reads as one sentence). Reviewers should confirm with a screen reader. | List |
| D-13 | Motion costs about 4 KB of JavaScript on every page (more on the board and directory); some pages just under the 170 KB content-page budget will cross it. Revised: the site already has a scroll reveal that costs no JavaScript (CSS view timelines; Chrome, Edge and recent Safari, not Firefox). | Accept for the requested motion; each crossing is listed. Revised alternative: keep the CSS reveal site-wide (adding the fade to it) and use Motion only on the board and the directory, where it does what CSS cannot (list entry, glide, presence); no content page crosses the budget, and Firefox readers see no reveal |
| D-14 | Revised (new): the directory shows every shop in A–Z without "Show more", reversing round 13's cap, so a phone page is about 12,000 px per terminal (about twice that with both). The sticky A–Z bar is the way through it. | No cap, sticky A–Z bar. Alternative: keep "Show more" inside each letter after 12 tiles |
| D-15 | Revised (new): real airline logos now sit on simulated flights, including simulated delays and cancellations (an Emirates logo beside "Cancelled"). Every view keeps the Demo label, but a screenshot could be read as a real disruption by that airline. | Logos on the board as specified. Alternative: logos only on the flight page and My journey, codes on the board |
| D-16 | Revised (new): the strip shows the most recent critical alert for the whole network on every page, because the shared layout cannot know which airport a page is about. On a Penang page, a KLIA alert may show and Penang's own alert sit behind "+1 more". | As stated. Alternative: a second, airport-scoped strip in the airport pages' layout |
| R-1 | Several references could not be read (apple.com, uniqlo.com, both Premium Outlets sites; Hamad's rows). This spec follows the owner's descriptions and general practice, not observed pages. | Allow those hosts and re-run the studies if the owner wants closer alignment |
| R-2 | Commons files can be deleted or replaced (BA already has a deletion request on one file). | Local copies with metadata; re-run `fetch.mjs` before each release |
