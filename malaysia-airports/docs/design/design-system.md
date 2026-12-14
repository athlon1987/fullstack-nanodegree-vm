# Malaysia Airports design system

Version 2.4 ("Direction v2: premium, clean, app-like", with the round-ten, round-eleven,
round-fourteen and round-fifteen additions), 14 December 2026. Concept prototype; not an official Malaysia Airports Holdings Berhad
(MAHB) property. The
living version of this document is the style guide at `/en/design-system` (and `/ms/design-system`),
which renders every token and component below in the light, dark and high-contrast themes. The
direction and its reasons are in `docs/design/direction.md`.

**History.** Version 1.0 (17 November 2026) synthesised three concepts (A Tenun, B Rimba, C
Laluan): warm paper, songket indigo, Fraunces headings, small radii and outline cards. The client
found it basic. Version 2.0 keeps every structural, data, honesty and accessibility rule of 1.0 and
replaces the visual language: midnight navy and gold, white and cool-grey surfaces, real
photography behind scrims, glass panels, big Hanken Grotesk headings, generous radii, soft layered
shadows and app-like pill controls. Component props and accessible behaviour did not change; new
variants and primitives were added (section 11).

Version 2.1 (round ten, 5 December 2026) answers four client requests without changing the colour,
type or component rules of 2.0. The made-up mark and serif wordmark are replaced by Malaysia
Airports' own logo (section 10.4). Motion becomes a system with its own tokens and rules
(section 7). Every airport section without content now has a coming-soon page, and each section has
a network page (section 16). The network map is redrawn from Natural Earth coastlines (section 17).
How each was built and measured: `docs/qa/fixes/round10-brand-map.md`, `round10-pages.md` and
`round10-motion.md` (with polish passes 0 to 3); verification: `docs/qa/verification.md`, "Round
ten" (R10-1 to R10-15).

Version 2.2 (round eleven, 5 and 6 December 2026) closes round ten's open points and answers four
more client requests, again without changing the colour, type or component rules of 2.0. The
logo appears only in its official full-colour form on white, and the header bar follows the theme
(section 10.4). The key pages' heroes move: a licensed clip or a slow drift of the photograph,
always with a Pause button (section 7.8). Terminal maps become floor plans that place every shop,
restaurant, amenity and information point Malaysia Airports publishes (section 18, new). The
corporate pages gain a leadership page with the published portraits (section 19, new). The
network map is drawn at the directory's size on every page, with every name at full ink and
Borneo the larger panel on phones (sections 16.3 and 17), and the coming-soon cards turn through
each airport's photographs (section 8.1). Build log: `docs/qa/fixes/round11.md` (one section per
piece of work, then "Speed" and "Polish 0"); critiques: `docs/design/critique-round11-0.md` (7.5 of
10) and `critique-round11-1.md` (8.0, no blockers); verification: `docs/qa/verification.md`, "Round
eleven" (R11-1 to R11-15).

Version 2.3 (round fourteen, 8 December 2026) answers the owner's five round-14 requests and keeps
the colour palette, imagery, radii, elevation and component props of 2.0. **Type** becomes one family
as on apple.com: the system's San Francisco on Apple devices, self-hosted Inter elsewhere, an
Apple-like scale with a 17 px body (section 3). **Ornaments** go: no gold dash, diamond, bar or
hairline beside a label, and labels are never gold (section 3.2). A **critical alert strip** sits at
the top of every page (section 20). **Every box of a grid is the same size** (section 21). The
**flights board** is one row per flight with airline logos and scrolls through the whole day
(section 22); **shops** are a store directory of equal logo tiles in A to Z groups (section 23),
with every logo credited (section 23.4). **Motion** moves to the Motion library for site-wide
scroll reveals and the board's and directory's list motion (section 7, rewritten). Binding spec:
`docs/design/round14-spec.md`; build logs `docs/qa/fixes/round14-a.md` and `round14-b.md`; the
integration and every measurement in `docs/qa/fixes/round14.md`.

Version 2.4 (round fifteen, 14 December 2026) answers the owner's verdict on round 14 live ("the web
feels so busy … i dont really know where to navigate"): the look of 2.3 is unchanged and the
**structure** changes. One navigation system on every page, drawn from one site tree: four header
menus that name every destination of their category, a sticky local nav with a **Sections** panel on
airport and corporate pages, the unchanged phone bar with a two-level Menu, and a footer that is the
complete directory (section 24, new). Every level opens with its complete set as **equal tiles**
(icon and name) before any content; below the first screen, one idea per screen. Small print, tags,
sources and repeated blocks have budgets (section 12). Coming-soon pages leave the navigation and the
network pages become one-screen pickers (section 16, rewritten). Binding spec:
`docs/design/round15-spec.md`; build logs `docs/qa/fixes/round15-s0.md`, `round15-a.md`,
`round15-b.md`, `round15-c.md`; the integration, the acceptance run and every measurement in
`docs/qa/fixes/round15.md`.

## 1. Principles

1. **Calm before clever.** Show the next step first. One primary action per view; everything else
   waits its turn. Drama comes from one photograph and one big heading, never from decoration
   competing with a time, a gate or a status.
2. **Honest by design.** Simulated data is always labelled (the demonstration banner or tag), every
   published fact shows its source, every piece of guidance carries a provenance tag. In v2 these
   labels are quieter and more elegant; they are never removed.
3. **Made for every traveller.** Keyboard, screen reader, large text, high contrast, reduced motion
   and forced colours are designed in the first draft. WCAG 2.2 AA is the floor, including text over
   photographs.
4. **Quietly Malaysian.** Identity comes from real photographs of our airports and places, warm
   gold detail and the woven motifs of v1 used sparingly. Never flags, emblems or clip art.

Colour rules that are not negotiable:

- **Brand colour is never a status colour.** Midnight navy means "Malaysia Airports" and "the main
  action". It never means on time, delayed or cancelled.
- **Gold is an accent, not a signal.** One gold action, kicker or rule per view. Gold never marks a
  status. (The amber of delayed flights and demonstration data is a different, more saturated
  colour, always paired with an icon and words.)
- **Focus has its own colour.** Orchid, neither brand nor status; light orchid over media.

## 2. Colour

All colours are semantic tokens in `src/app/globals.css` (Tailwind 4 `@theme`), exposed as
utilities (`bg-page`, `text-ink-2`, `border-line-control`, `bg-flight-boarding-bg`, ...).
Components never use raw hex values. `node scripts/design-tokens.mjs` reads the file, measures every
pair in every theme, regenerates `src/components/design-system/token-data.ts` and fails on any pair
below AA.

### 2.1 Themes and scopes

| Theme or scope | How it is selected |
|---|---|
| Light | Default; `html[data-theme="light"]` |
| Dark | `html[data-theme="dark"]`, set before first paint; without JavaScript the stylesheet follows `prefers-color-scheme` on its own (a mirrored block the audit script keeps in sync). The page becomes midnight; the primary action turns near-white. |
| High contrast (light and dark) | `html[data-contrast="more"]`. Lines become ink-strength, status and provenance borders take the text colour, glass turns solid, focus rings grow to 3 px. |
| Forced colours | `@media (forced-colors: active)`: system colours; glass loses its blur and gains a boundary, scrims step aside (the system draws its own backplate), selected states use Highlight. |
| `.surface-board` | The flight board: a neutral midnight data surface, the same in both themes. Components inside take board colours. |
| `.on-media` | Anything over a photograph, a scrim, a dark glass panel or a midnight band (`Section tone="midnight"`, `HeroMedia`, `MediaCard`, `GlassPanel tone="dark"`, `Button variant="glass"`). Components inside take white and light ink and the light focus ring. |

### 2.2 The palette

| Role | Light | Dark | Notes |
|---|---|---|---|
| `midnight`, `midnight-2` | #070c22, #0f1a3d | same | The brand base: hero bands, scrims, footers, the board. |
| `primary` / `on-primary` | #0b1640 / #ffffff | #eef1fa / #0b1230 | The one main action. |
| `primary-ink`, `primary-soft` | #1f3080, #e7eaf5 | #b4c2ff, #1a2550 | Brand text and tints. |
| `gold`, `gold-hover` / `on-gold` | #c49a50, #d2ab64 / #0b1230 | #d6b46e, #e3c382 / #0b1230 | The gold button and rules. |
| `gold-ink`, `gold-soft`, `gold-bright` | #7f5b16, #f6eddb, #e8cb8c | #e5c88a, #2a2416, #e8cb8c | Gold text, gold tint, gold on midnight. |
| `page`, `page-subtle` | #f6f7f9, #eceef3 | #060a18, #0b1124 | Cool, airy page and bands. |
| `surface`, `surface-raised`, `surface-sunken` | #ffffff, #ffffff, #eef0f4 | #10172e, #172040, #04060f | Cards lift by shadow. |
| `ivory` | #faf7f0 | #0f1426 | One editorial band per page at most. |
| `fill`, `fill-hover` | #e9ecf2, #dfe3eb | #1c2547, #263058 | Tracks, chips, secondary fills. |
| `ink`, `ink-2`, `ink-3` | #0b1230, #3d4560, #5a6178 | #f4f6fb, #c2c8db, #9aa2ba | Navy-black text, never pure black. |
| `line`, `line-strong`, `line-control` | #e2e5ec, #cdd2dc, #80879c | #1e2640, #2f3858, #7a84a6 | Hairlines; `line-control` bounds form fields at 3:1. |
| `focus` | #a6157f | #ff9fdc | Light orchid #ffb8e8 over media. |
| `leaf`, `leaf-soft` | #1a6a48, #e1f1e8 | #8fd3ae, #12382b | Illustration and positive accents. |
| `logo-plate` (2.2) | #ffffff | #ffffff | The white ground of the logo: its plate and the header's tab. The same in every theme and scope, and kept white in forced colours (section 10.4). Never used for anything else. |

**Flight status tones** (`StatusPill`): each tone has `-fg` on `-bg` (soft pill) and `-on` on
`-solid` (strong pill). All pass 4.5:1 in light, dark, both high-contrast themes and on the board.

| Tone | Used for | Light fg / bg / solid | Dark fg / bg / solid |
|---|---|---|---|
| `scheduled` | Scheduled, check-in closed, en route | #3d4560 / #eceef3 / #3d4560 | #c9cfe0 / #1b2340 / #c9cfe0 |
| `ontime` | Check-in open (moving as planned) | #0b6b3f / #e3f5eb / #0e7a47 | #6ee0a2 / #0e3324 / #3ccf82 |
| `boarding` | Boarding; final call (solid) | #0a4fc2 / #e6eeff / #1557d4 | #a3c2ff / #13285c / #5b95ff |
| `delayed` | Delayed | #8c4500 / #fff0d9 / #f0a032 (ink text) | #ffc66e / #3d2a08 / #f6b24c |
| `cancelled` | Cancelled | #b0121e / #fde8e9 / #c41e2a | #ffa0a5 / #4a161c / #ff737a |
| `landed` | Landed, at gate, bags on belt | #09636d / #dff3f4 / #0c707c | #72d7de / #0b3439 / #3cc5cf |
| `departed` | Gate closed, departed, completed | #585f75 / #eceef3 / #5f667c | #a3aac0 / #171e38 / #a3aac0 |

The general status tones (`positive`, `warning`, `critical`, `info`, `neutral`) use the same hues
(green, amber, red, blue, slate) for callouts, chips and errors. Provenance tones stay four forms
(official solid, estimated outlined, suggestion tinted, demonstration amber), now softer:
demonstration is a pale amber (#fbecc4, dark #33270a) with fine diagonal threads instead of loud
hazard stripes, and keeps its words in every view.

### 2.3 Glass and scrims

| Token | Value | Use |
|---|---|---|
| `glass` utility | `surface` at 84 % + 20 px blur + saturate, hairline, `shadow-lg` | Frosted panel that follows the theme. `ink-3` is raised to `ink-2` inside. |
| `glass-dark` utility | `glass-dark` #0a1130 at 72 % + blur, white hairline, `shadow-glass` | Smoky midnight glass over photographs, both themes; pair with `on-media`. |
| `scrim-behind` / `scrim-behind-left` | `scrim` #050918 at 78 % under the words, fading out 6 rem above (or 8 rem beside) them | Content-relative scrim: put it on the block holding the words, however tall it grows. |
| `scrim-bottom`, `scrim-left`, `scrim-top` | 78 % in the first 40 % from the edge, 35 % at 70 %, then clear | Image-relative scrims for fixed layouts; words stay inside the first 40 %. |
| `scrim-full` | 35 % veil | Mood only: words over it go on a `GlassPanel`. |
| `surface-midnight` | midnight with two soft navy glows | Midnight bands and cards (`Section tone="midnight"`, `Card variant="midnight"`). |

**The 4.5:1 rule over photographs.** The audit composites each glass and scrim over a pure white
and a pure black picture and measures the text on the result (the worst cases). White text on
`glass-dark` over white: 7.47:1; `on-midnight-dim` on it: 5.40:1; white in the scrim text zone
over white: 10.47:1 (dim 7.56:1); theme glass with `ink-2`: 6.51:1 over black (light) and 6.56:1
over white (dark). `gold-bright` measures 4.75:1 on glass and 6.66:1 on the scrim, but over media it is reserved for
large text, kickers and icons. Glass turns solid without
`backdrop-filter`, with `prefers-reduced-transparency: reduce`, and in high contrast.

### 2.4 Measured contrast

147 pairs measured in eight themes and scopes (light, dark, board, media, and the high-contrast
version of each). Lowest text ratio **4.84:1**, lowest boundary ratio **3.08:1**. Text needs 4.5,
boundaries and focus 3.0; decorative hairlines are reported only. Generated by
`node scripts/design-tokens.mjs` (the tables below are its output).

**Ink**

| Foreground | Background | Needs | Light | Dark | HC light | HC dark |
|---|---|---|---|---|---|---|
| `ink` | `page` | 4.5 | #0b1230 on #f6f7f9 **17.13** | #f4f6fb on #060a18 **18.24** | #000824 on #ffffff **19.80** | #ffffff on #000000 **21.00** |
| `ink-2` | `page` | 4.5 | #3d4560 on #f6f7f9 **8.83** | #c2c8db on #060a18 **11.81** | #1b2140 on #ffffff **15.69** | #e8eaf3 on #000000 **17.49** |
| `ink-3` | `page` | 4.5 | #5a6178 on #f6f7f9 **5.73** | #9aa2ba on #060a18 **7.75** | #262d4d on #ffffff **13.41** | #d3d7e6 on #000000 **14.63** |
| `ink` | `page-subtle` | 4.5 | #0b1230 on #eceef3 **15.82** | #f4f6fb on #0b1124 **17.34** | #000824 on #f1f2f6 **17.70** | #ffffff on #05081a **19.88** |
| `ink-2` | `page-subtle` | 4.5 | #3d4560 on #eceef3 **8.15** | #c2c8db on #0b1124 **11.23** | #1b2140 on #f1f2f6 **14.02** | #e8eaf3 on #05081a **16.56** |
| `ink-3` | `page-subtle` | 4.5 | #5a6178 on #eceef3 **5.29** | #9aa2ba on #0b1124 **7.36** | #262d4d on #f1f2f6 **11.99** | #d3d7e6 on #05081a **13.85** |
| `ink` | `surface` | 4.5 | #0b1230 on #ffffff **18.36** | #f4f6fb on #10172e **16.40** | #000824 on #ffffff **19.80** | #ffffff on #070b20 **19.48** |
| `ink-2` | `surface` | 4.5 | #3d4560 on #ffffff **9.46** | #c2c8db on #10172e **10.62** | #1b2140 on #ffffff **15.69** | #e8eaf3 on #070b20 **16.23** |
| `ink-3` | `surface` | 4.5 | #5a6178 on #ffffff **6.14** | #9aa2ba on #10172e **6.96** | #262d4d on #ffffff **13.41** | #d3d7e6 on #070b20 **13.57** |
| `ink` | `surface-raised` | 4.5 | #0b1230 on #ffffff **18.36** | #f4f6fb on #172040 **14.74** | #000824 on #ffffff **19.80** | #ffffff on #0e1430 **18.08** |
| `ink-2` | `surface-raised` | 4.5 | #3d4560 on #ffffff **9.46** | #c2c8db on #172040 **9.55** | #1b2140 on #ffffff **15.69** | #e8eaf3 on #0e1430 **15.06** |
| `ink-3` | `surface-raised` | 4.5 | #5a6178 on #ffffff **6.14** | #9aa2ba on #172040 **6.26** | #262d4d on #ffffff **13.41** | #d3d7e6 on #0e1430 **12.59** |
| `ink` | `surface-sunken` | 4.5 | #0b1230 on #eef0f4 **16.09** | #f4f6fb on #04060f **18.70** | #000824 on #f1f2f6 **17.70** | #ffffff on #000000 **21.00** |
| `ink-2` | `surface-sunken` | 4.5 | #3d4560 on #eef0f4 **8.29** | #c2c8db on #04060f **12.11** | #1b2140 on #f1f2f6 **14.02** | #e8eaf3 on #000000 **17.49** |
| `ink-3` | `surface-sunken` | 4.5 | #5a6178 on #eef0f4 **5.38** | #9aa2ba on #04060f **7.94** | #262d4d on #f1f2f6 **11.99** | #d3d7e6 on #000000 **14.63** |

**Brand**

| Foreground | Background | Needs | Light | Dark | HC light | HC dark |
|---|---|---|---|---|---|---|
| `primary-ink` | `page` | 4.5 | #1f3080 on #f6f7f9 **10.92** | #b4c2ff on #060a18 **11.36** | #0b1a5c on #ffffff **15.95** | #dde4ff on #000000 **16.61** |
| `primary-ink` | `page-subtle` | 4.5 | #1f3080 on #eceef3 **10.09** | #b4c2ff on #0b1124 **10.80** | #0b1a5c on #f1f2f6 **14.25** | #dde4ff on #05081a **15.73** |
| `primary-ink` | `surface` | 4.5 | #1f3080 on #ffffff **11.71** | #b4c2ff on #10172e **10.22** | #0b1a5c on #ffffff **15.95** | #dde4ff on #070b20 **15.41** |
| `primary-ink` | `surface-raised` | 4.5 | #1f3080 on #ffffff **11.71** | #b4c2ff on #172040 **9.18** | #0b1a5c on #ffffff **15.95** | #dde4ff on #0e1430 **14.30** |
| `primary-ink` | `primary-soft` | 4.5 | #1f3080 on #e7eaf5 **9.75** | #b4c2ff on #1a2550 **8.49** | #0b1a5c on #e7eaf5 **13.28** | #dde4ff on #1a2550 **11.66** |
| `on-primary` | `primary` | 4.5 | #ffffff on #0b1640 **17.45** | #0b1230 on #eef1fa **16.26** | #ffffff on #050b2a **19.30** | #0b1230 on #ffffff **18.36** |
| `on-primary` | `primary-hover` | 4.5 | #ffffff on #1b2a63 **13.47** | #0b1230 on #ffffff **18.36** | #ffffff on #000000 **21.00** | #0b1230 on #e8eaf3 **15.29** |
| `primary` | `page` | 3.0 | #0b1640 on #f6f7f9 **16.28** | #eef1fa on #060a18 **17.47** | #050b2a on #ffffff **19.30** | #ffffff on #000000 **21.00** |
| `primary` | `surface` | 3.0 | #0b1640 on #ffffff **17.45** | #eef1fa on #10172e **15.70** | #050b2a on #ffffff **19.30** | #ffffff on #070b20 **19.48** |
| `on-gold` | `gold` | 4.5 | #0b1230 on #c49a50 **7.07** | #0b1230 on #d6b46e **9.28** | #0b1230 on #a67c2e **4.84** | #0b1230 on #e8cb8c **11.67** |
| `on-gold` | `gold-hover` | 4.5 | #0b1230 on #d2ab64 **8.52** | #0b1230 on #e3c382 **10.83** | #0b1230 on #d2ab64 **8.52** | #0b1230 on #e3c382 **10.83** |

**Surfaces**

| Foreground | Background | Needs | Light | Dark | HC light | HC dark |
|---|---|---|---|---|---|---|
| `ink` | `fill` | 4.5 | #0b1230 on #e9ecf2 **15.51** | #f4f6fb on #1c2547 **13.82** | #000824 on #e3e6ee **15.86** | #ffffff on #1a2244 **15.48** |
| `ink-2` | `fill` | 4.5 | #3d4560 on #e9ecf2 **7.99** | #c2c8db on #1c2547 **8.95** | #1b2140 on #e3e6ee **12.56** | #e8eaf3 on #1a2244 **12.89** |
| `ink` | `fill-hover` | 4.5 | #0b1230 on #dfe3eb **14.27** | #f4f6fb on #263058 **11.79** | #000824 on #d4d8e3 **13.89** | #ffffff on #242e58 **13.07** |
| `ink-2` | `fill-hover` | 4.5 | #3d4560 on #dfe3eb **7.35** | #c2c8db on #263058 **7.64** | #1b2140 on #d4d8e3 **11.00** | #e8eaf3 on #242e58 **10.88** |
| `ink` | `ivory` | 4.5 | #0b1230 on #faf7f0 **17.16** | #f4f6fb on #0f1426 **16.91** | #000824 on #ffffff **19.80** | #ffffff on #070b20 **19.48** |
| `ink-2` | `ivory` | 4.5 | #3d4560 on #faf7f0 **8.84** | #c2c8db on #0f1426 **10.95** | #1b2140 on #ffffff **15.69** | #e8eaf3 on #070b20 **16.23** |
| `on-midnight` | `midnight` | 4.5 | #ffffff on #070c22 **19.35** | #ffffff on #070c22 **19.35** | #ffffff on #070c22 **19.35** | #ffffff on #070c22 **19.35** |
| `on-midnight-dim` | `midnight` | 4.5 | #d6dbe9 on #070c22 **13.98** | #d6dbe9 on #070c22 **13.98** | #d6dbe9 on #070c22 **13.98** | #d6dbe9 on #070c22 **13.98** |
| `gold-bright` | `midnight` | 4.5 | #e8cb8c on #070c22 **12.30** | #e8cb8c on #070c22 **12.30** | #e8cb8c on #070c22 **12.30** | #e8cb8c on #070c22 **12.30** |
| `on-midnight` | `midnight-2` | 4.5 | #ffffff on #0f1a3d **16.99** | #ffffff on #0f1a3d **16.99** | #ffffff on #0f1a3d **16.99** | #ffffff on #0f1a3d **16.99** |
| `on-midnight-dim` | `midnight-2` | 4.5 | #d6dbe9 on #0f1a3d **12.27** | #d6dbe9 on #0f1a3d **12.27** | #d6dbe9 on #0f1a3d **12.27** | #d6dbe9 on #0f1a3d **12.27** |
| `gold-bright` | `midnight-2` | 4.5 | #e8cb8c on #0f1a3d **10.80** | #e8cb8c on #0f1a3d **10.80** | #e8cb8c on #0f1a3d **10.80** | #e8cb8c on #0f1a3d **10.80** |
| `on-inverse` | `inverse` | 4.5 | #ffffff on #0b1230 **18.36** | #f4f6fb on #121a38 **15.78** | #ffffff on #0b1230 **18.36** | #f4f6fb on #121a38 **15.78** |
| `on-inverse-dim` | `inverse` | 4.5 | #c3c9dc on #0b1230 **11.11** | #c2c8db on #121a38 **10.22** | #c3c9dc on #0b1230 **11.11** | #c2c8db on #121a38 **10.22** |

**Accents**

| Foreground | Background | Needs | Light | Dark | HC light | HC dark |
|---|---|---|---|---|---|---|
| `gold-ink` | `page` | 4.5 | #7f5b16 on #f6f7f9 **5.74** | #e5c88a on #060a18 **12.17** | #5a3f07 on #ffffff **9.77** | #f2dcaa on #000000 **15.59** |
| `gold-ink` | `page-subtle` | 4.5 | #7f5b16 on #eceef3 **5.30** | #e5c88a on #0b1124 **11.57** | #5a3f07 on #f1f2f6 **8.73** | #f2dcaa on #05081a **14.76** |
| `gold-ink` | `surface` | 4.5 | #7f5b16 on #ffffff **6.15** | #e5c88a on #10172e **10.94** | #5a3f07 on #ffffff **9.77** | #f2dcaa on #070b20 **14.46** |
| `gold-ink` | `gold-soft` | 4.5 | #7f5b16 on #f6eddb **5.29** | #e5c88a on #2a2416 **9.51** | #5a3f07 on #f6eddb **8.40** | #f2dcaa on #2a2416 **11.44** |
| `gold` | `page` | n/a | #c49a50 on #f6f7f9 **2.42** | #d6b46e on #060a18 **9.97** | #a67c2e on #ffffff **3.78** | #e8cb8c on #000000 **13.35** |
| `gold` | `surface` | n/a | #c49a50 on #ffffff **2.59** | #d6b46e on #10172e **8.96** | #a67c2e on #ffffff **3.78** | #e8cb8c on #070b20 **12.38** |
| `leaf` | `page` | 4.5 | #1a6a48 on #f6f7f9 **6.12** | #8fd3ae on #060a18 **11.36** | #0f4a31 on #ffffff **10.27** | #b6f2d2 on #000000 **16.62** |
| `leaf` | `surface` | 4.5 | #1a6a48 on #ffffff **6.56** | #8fd3ae on #10172e **10.21** | #0f4a31 on #ffffff **10.27** | #b6f2d2 on #070b20 **15.42** |
| `leaf` | `leaf-soft` | 4.5 | #1a6a48 on #e1f1e8 **5.61** | #8fd3ae on #12382b **7.43** | #0f4a31 on #e1f1e8 **8.78** | #b6f2d2 on #12382b **10.21** |
| `focus` | `page` | 3.0 | #a6157f on #f6f7f9 **6.45** | #ff9fdc on #060a18 **10.56** | #86095f on #ffffff **9.46** | #ffc2e9 on #000000 **14.14** |
| `focus` | `page-subtle` | 3.0 | #a6157f on #eceef3 **5.96** | #ff9fdc on #0b1124 **10.04** | #86095f on #f1f2f6 **8.46** | #ffc2e9 on #05081a **13.39** |
| `focus` | `surface` | 3.0 | #a6157f on #ffffff **6.91** | #ff9fdc on #10172e **9.49** | #86095f on #ffffff **9.46** | #ffc2e9 on #070b20 **13.12** |
| `focus` | `surface-raised` | 3.0 | #a6157f on #ffffff **6.91** | #ff9fdc on #172040 **8.53** | #86095f on #ffffff **9.46** | #ffc2e9 on #0e1430 **12.17** |
| `focus` | `surface-sunken` | 3.0 | #a6157f on #eef0f4 **6.06** | #ff9fdc on #04060f **10.83** | #86095f on #f1f2f6 **8.46** | #ffc2e9 on #000000 **14.14** |
| `focus` | `primary-soft` | 3.0 | #a6157f on #e7eaf5 **5.76** | #ff9fdc on #1a2550 **7.89** | #86095f on #e7eaf5 **7.88** | #ffc2e9 on #1a2550 **9.93** |

**Lines**

| Foreground | Background | Needs | Light | Dark | HC light | HC dark |
|---|---|---|---|---|---|---|
| `line-control` | `page` | 3.0 | #80879c on #f6f7f9 **3.34** | #7a84a6 on #060a18 **5.33** | #1b2140 on #ffffff **15.69** | #e8eaf3 on #000000 **17.49** |
| `line-control` | `page-subtle` | 3.0 | #80879c on #eceef3 **3.08** | #7a84a6 on #0b1124 **5.07** | #1b2140 on #f1f2f6 **14.02** | #e8eaf3 on #05081a **16.56** |
| `line-control` | `surface` | 3.0 | #80879c on #ffffff **3.58** | #7a84a6 on #10172e **4.79** | #1b2140 on #ffffff **15.69** | #e8eaf3 on #070b20 **16.23** |
| `line-control` | `surface-raised` | 3.0 | #80879c on #ffffff **3.58** | #7a84a6 on #172040 **4.31** | #1b2140 on #ffffff **15.69** | #e8eaf3 on #0e1430 **15.06** |
| `line-control` | `surface-sunken` | 3.0 | #80879c on #eef0f4 **3.13** | #7a84a6 on #04060f **5.47** | #1b2140 on #f1f2f6 **14.02** | #e8eaf3 on #000000 **17.49** |
| `line` | `page` | n/a | #e2e5ec on #f6f7f9 **1.17** | #1e2640 on #060a18 **1.32** | #7d8399 on #ffffff **3.76** | #6e7598 on #000000 **4.66** |
| `line-strong` | `page` | n/a | #cdd2dc on #f6f7f9 **1.41** | #2f3858 on #060a18 **1.71** | #4b5168 on #ffffff **7.84** | #a2a8c4 on #000000 **8.93** |
| `line` | `surface` | n/a | #e2e5ec on #ffffff **1.26** | #1e2640 on #10172e **1.18** | #7d8399 on #ffffff **3.76** | #6e7598 on #070b20 **4.32** |
| `line-strong` | `surface` | n/a | #cdd2dc on #ffffff **1.51** | #2f3858 on #10172e **1.54** | #4b5168 on #ffffff **7.84** | #a2a8c4 on #070b20 **8.28** |

**Status**

| Foreground | Background | Needs | Light | Dark | HC light | HC dark |
|---|---|---|---|---|---|---|
| `positive-fg` | `positive-bg` | 4.5 | #0b6b3f on #e3f5eb **5.80** | #6ee0a2 on #0e3324 **8.46** | #064d2c on #e3f5eb **8.79** | #b6f2d2 on #0e3324 **10.95** |
| `positive-fg` | `page` | 4.5 | #0b6b3f on #f6f7f9 **6.14** | #6ee0a2 on #060a18 **12.07** | #064d2c on #ffffff **9.97** | #b6f2d2 on #000000 **16.62** |
| `positive-fg` | `surface` | 4.5 | #0b6b3f on #ffffff **6.58** | #6ee0a2 on #10172e **10.85** | #064d2c on #ffffff **9.97** | #b6f2d2 on #070b20 **15.42** |
| `positive-border` | `page` | 3.0 | #3d9a6c on #f6f7f9 **3.24** | #3c9f6e on #060a18 **5.99** | #064d2c on #ffffff **9.97** | #b6f2d2 on #000000 **16.62** |
| `positive-border` | `surface` | 3.0 | #3d9a6c on #ffffff **3.47** | #3c9f6e on #10172e **5.38** | #064d2c on #ffffff **9.97** | #b6f2d2 on #070b20 **15.42** |
| `warning-fg` | `warning-bg` | 4.5 | #8c4500 on #fff0d9 **6.31** | #ffc66e on #3d2a08 **8.84** | #613000 on #fff0d9 **9.69** | #ffd88f on #3d2a08 **10.09** |
| `warning-fg` | `page` | 4.5 | #8c4500 on #f6f7f9 **6.60** | #ffc66e on #060a18 **12.73** | #613000 on #ffffff **10.87** | #ffd88f on #000000 **15.47** |
| `warning-fg` | `surface` | 4.5 | #8c4500 on #ffffff **7.07** | #ffc66e on #10172e **11.44** | #613000 on #ffffff **10.87** | #ffd88f on #070b20 **14.35** |
| `warning-border` | `page` | 3.0 | #ad7412 on #f6f7f9 **3.70** | #b8862e on #060a18 **6.09** | #613000 on #ffffff **10.87** | #ffd88f on #000000 **15.47** |
| `warning-border` | `surface` | 3.0 | #ad7412 on #ffffff **3.97** | #b8862e on #10172e **5.47** | #613000 on #ffffff **10.87** | #ffd88f on #070b20 **14.35** |
| `critical-fg` | `critical-bg` | 4.5 | #b0121e on #fde8e9 **6.06** | #ffa0a5 on #4a161c **7.60** | #7c0b14 on #fde8e9 **9.34** | #ffc7ca on #4a161c **10.03** |
| `critical-fg` | `page` | 4.5 | #b0121e on #f6f7f9 **6.63** | #ffa0a5 on #060a18 **10.16** | #7c0b14 on #ffffff **10.96** | #ffc7ca on #000000 **14.27** |
| `critical-fg` | `surface` | 4.5 | #b0121e on #ffffff **7.11** | #ffa0a5 on #10172e **9.14** | #7c0b14 on #ffffff **10.96** | #ffc7ca on #070b20 **13.24** |
| `critical-border` | `page` | 3.0 | #d9605f on #f6f7f9 **3.38** | #c9606a on #060a18 **5.04** | #7c0b14 on #ffffff **10.96** | #ffc7ca on #000000 **14.27** |
| `critical-border` | `surface` | 3.0 | #d9605f on #ffffff **3.62** | #c9606a on #10172e **4.53** | #7c0b14 on #ffffff **10.96** | #ffc7ca on #070b20 **13.24** |
| `info-fg` | `info-bg` | 4.5 | #0a4fc2 on #e6eeff **6.19** | #a3c2ff on #13285c **7.88** | #06358a on #e6eeff **9.57** | #c8daff on #13285c **10.04** |
| `info-fg` | `page` | 4.5 | #0a4fc2 on #f6f7f9 **6.73** | #a3c2ff on #060a18 **11.00** | #06358a on #ffffff **11.14** | #c8daff on #000000 **14.92** |
| `info-fg` | `surface` | 4.5 | #0a4fc2 on #ffffff **7.21** | #a3c2ff on #10172e **9.89** | #06358a on #ffffff **11.14** | #c8daff on #070b20 **13.85** |
| `info-border` | `page` | 3.0 | #4c7fd9 on #f6f7f9 **3.66** | #5b86d6 on #060a18 **5.47** | #06358a on #ffffff **11.14** | #c8daff on #000000 **14.92** |
| `info-border` | `surface` | 3.0 | #4c7fd9 on #ffffff **3.92** | #5b86d6 on #10172e **4.92** | #06358a on #ffffff **11.14** | #c8daff on #070b20 **13.85** |
| `neutral-fg` | `neutral-bg` | 4.5 | #3d4560 on #eceef3 **8.15** | #c9cfe0 on #1b2340 **9.90** | #1b2140 on #eceef3 **13.51** | #e8e9f3 on #1b2340 **12.77** |
| `neutral-fg` | `page` | 4.5 | #3d4560 on #f6f7f9 **8.83** | #c9cfe0 on #060a18 **12.66** | #1b2140 on #ffffff **15.69** | #e8e9f3 on #000000 **17.38** |
| `neutral-fg` | `surface` | 4.5 | #3d4560 on #ffffff **9.46** | #c9cfe0 on #10172e **11.38** | #1b2140 on #ffffff **15.69** | #e8e9f3 on #070b20 **16.12** |
| `neutral-border` | `page` | 3.0 | #80879c on #f6f7f9 **3.34** | #7a84a6 on #060a18 **5.33** | #1b2140 on #ffffff **15.69** | #e8e9f3 on #000000 **17.38** |
| `neutral-border` | `surface` | 3.0 | #80879c on #ffffff **3.58** | #7a84a6 on #10172e **4.79** | #1b2140 on #ffffff **15.69** | #e8e9f3 on #070b20 **16.12** |
| `page` | `critical-fg` | 4.5 | #f6f7f9 on #b0121e **6.63** | #060a18 on #ffa0a5 **10.16** | #ffffff on #7c0b14 **10.96** | #000000 on #ffc7ca **14.27** |

**Provenance**

| Foreground | Background | Needs | Light | Dark | HC light | HC dark |
|---|---|---|---|---|---|---|
| `official-fg` | `official-bg` | 4.5 | #ffffff on #0b1230 **18.36** | #0b1230 on #f4f6fb **16.98** | #ffffff on #000824 **19.80** | #000000 on #ffffff **21.00** |
| `estimated-fg` | `estimated-bg` | 4.5 | #0b1230 on #ffffff **18.36** | #f4f6fb on #10172e **16.40** | #000824 on #ffffff **19.80** | #ffffff on #10172e **17.73** |
| `estimated-border` | `page` | 3.0 | #5a6178 on #f6f7f9 **5.73** | #c2c8db on #060a18 **11.81** | #000824 on #ffffff **19.80** | #ffffff on #000000 **21.00** |
| `estimated-border` | `surface` | 3.0 | #5a6178 on #ffffff **6.14** | #c2c8db on #10172e **10.62** | #000824 on #ffffff **19.80** | #ffffff on #070b20 **19.48** |
| `suggestion-fg` | `suggestion-bg` | 4.5 | #1f3080 on #e7eaf5 **9.75** | #b4c2ff on #1a2550 **8.49** | #0b1a5c on #e7eaf5 **13.28** | #dde4ff on #1a2550 **11.66** |
| `suggestion-border` | `page` | 3.0 | #1f3080 on #f6f7f9 **10.92** | #b4c2ff on #060a18 **11.36** | #0b1a5c on #ffffff **15.95** | #dde4ff on #000000 **16.61** |
| `suggestion-border` | `surface` | 3.0 | #1f3080 on #ffffff **11.71** | #b4c2ff on #10172e **10.22** | #0b1a5c on #ffffff **15.95** | #dde4ff on #070b20 **15.41** |
| `demo-fg` | `demo-bg` | 4.5 | #4a3200 on #fbecc4 **10.24** | #ffdc8f on #33270a **11.06** | #2e1f00 on #fbecc4 **13.63** | #ffe4a8 on #33270a **11.78** |
| `demo-border` | `page` | 3.0 | #a87a12 on #f6f7f9 **3.58** | #c99a2e on #060a18 **7.65** | #2e1f00 on #ffffff **16.00** | #ffd88f on #000000 **15.47** |
| `demo-border` | `surface` | 3.0 | #a87a12 on #ffffff **3.84** | #c99a2e on #10172e **6.87** | #2e1f00 on #ffffff **16.00** | #ffd88f on #070b20 **14.35** |
| `official-bg` | `page` | 3.0 | #0b1230 on #f6f7f9 **17.13** | #f4f6fb on #060a18 **18.24** | #000824 on #ffffff **19.80** | #ffffff on #000000 **21.00** |

**Flight**

| Foreground | Background | Needs | Light | Dark | HC light | HC dark |
|---|---|---|---|---|---|---|
| `flight-scheduled-fg` | `flight-scheduled-bg` | 4.5 | #3d4560 on #eceef3 **8.15** | #c9cfe0 on #1b2340 **9.90** | #1b2140 on #eceef3 **13.51** | #e8e9f3 on #1b2340 **12.77** |
| `flight-scheduled-fg` | `page` | 4.5 | #3d4560 on #f6f7f9 **8.83** | #c9cfe0 on #060a18 **12.66** | #1b2140 on #ffffff **15.69** | #e8e9f3 on #000000 **17.38** |
| `flight-scheduled-fg` | `surface` | 4.5 | #3d4560 on #ffffff **9.46** | #c9cfe0 on #10172e **11.38** | #1b2140 on #ffffff **15.69** | #e8e9f3 on #070b20 **16.12** |
| `flight-scheduled-on` | `flight-scheduled-solid` | 4.5 | #ffffff on #3d4560 **9.46** | #0b1230 on #c9cfe0 **11.79** | #ffffff on #3d4560 **9.46** | #0b1230 on #c9cfe0 **11.79** |
| `flight-ontime-fg` | `flight-ontime-bg` | 4.5 | #0b6b3f on #e3f5eb **5.80** | #6ee0a2 on #0e3324 **8.46** | #064d2c on #e3f5eb **8.79** | #b6f2d2 on #0e3324 **10.95** |
| `flight-ontime-fg` | `page` | 4.5 | #0b6b3f on #f6f7f9 **6.14** | #6ee0a2 on #060a18 **12.07** | #064d2c on #ffffff **9.97** | #b6f2d2 on #000000 **16.62** |
| `flight-ontime-fg` | `surface` | 4.5 | #0b6b3f on #ffffff **6.58** | #6ee0a2 on #10172e **10.85** | #064d2c on #ffffff **9.97** | #b6f2d2 on #070b20 **15.42** |
| `flight-ontime-on` | `flight-ontime-solid` | 4.5 | #ffffff on #0e7a47 **5.39** | #06101f on #3ccf82 **9.47** | #ffffff on #075a34 **8.32** | #06101f on #3ccf82 **9.47** |
| `flight-boarding-fg` | `flight-boarding-bg` | 4.5 | #0a4fc2 on #e6eeff **6.19** | #a3c2ff on #13285c **7.88** | #06358a on #e6eeff **9.57** | #c8daff on #13285c **10.04** |
| `flight-boarding-fg` | `page` | 4.5 | #0a4fc2 on #f6f7f9 **6.73** | #a3c2ff on #060a18 **11.00** | #06358a on #ffffff **11.14** | #c8daff on #000000 **14.92** |
| `flight-boarding-fg` | `surface` | 4.5 | #0a4fc2 on #ffffff **7.21** | #a3c2ff on #10172e **9.89** | #06358a on #ffffff **11.14** | #c8daff on #070b20 **13.85** |
| `flight-boarding-on` | `flight-boarding-solid` | 4.5 | #ffffff on #1557d4 **6.27** | #06101f on #5b95ff **6.52** | #ffffff on #0b3fa6 **9.22** | #06101f on #5b95ff **6.52** |
| `flight-delayed-fg` | `flight-delayed-bg` | 4.5 | #8c4500 on #fff0d9 **6.31** | #ffc66e on #3d2a08 **8.84** | #613000 on #fff0d9 **9.69** | #ffd88f on #3d2a08 **10.09** |
| `flight-delayed-fg` | `page` | 4.5 | #8c4500 on #f6f7f9 **6.60** | #ffc66e on #060a18 **12.73** | #613000 on #ffffff **10.87** | #ffd88f on #000000 **15.47** |
| `flight-delayed-fg` | `surface` | 4.5 | #8c4500 on #ffffff **7.07** | #ffc66e on #10172e **11.44** | #613000 on #ffffff **10.87** | #ffd88f on #070b20 **14.35** |
| `flight-delayed-on` | `flight-delayed-solid` | 4.5 | #0b1230 on #f0a032 **8.55** | #06101f on #f6b24c **10.34** | #0b1230 on #f0a032 **8.55** | #06101f on #f6b24c **10.34** |
| `flight-cancelled-fg` | `flight-cancelled-bg` | 4.5 | #b0121e on #fde8e9 **6.06** | #ffa0a5 on #4a161c **7.60** | #7c0b14 on #fde8e9 **9.34** | #ffc7ca on #4a161c **10.03** |
| `flight-cancelled-fg` | `page` | 4.5 | #b0121e on #f6f7f9 **6.63** | #ffa0a5 on #060a18 **10.16** | #7c0b14 on #ffffff **10.96** | #ffc7ca on #000000 **14.27** |
| `flight-cancelled-fg` | `surface` | 4.5 | #b0121e on #ffffff **7.11** | #ffa0a5 on #10172e **9.14** | #7c0b14 on #ffffff **10.96** | #ffc7ca on #070b20 **13.24** |
| `flight-cancelled-on` | `flight-cancelled-solid` | 4.5 | #ffffff on #c41e2a **5.88** | #06101f on #ff737a **7.24** | #ffffff on #8e101b **9.37** | #06101f on #ff737a **7.24** |
| `flight-landed-fg` | `flight-landed-bg` | 4.5 | #09636d on #dff3f4 **6.05** | #72d7de on #0b3439 **7.98** | #04464d on #dff3f4 **9.18** | #b2eef2 on #0b3439 **10.48** |
| `flight-landed-fg` | `page` | 4.5 | #09636d on #f6f7f9 **6.49** | #72d7de on #060a18 **11.73** | #04464d on #ffffff **10.56** | #b2eef2 on #000000 **16.40** |
| `flight-landed-fg` | `surface` | 4.5 | #09636d on #ffffff **6.96** | #72d7de on #10172e **10.54** | #04464d on #ffffff **10.56** | #b2eef2 on #070b20 **15.22** |
| `flight-landed-on` | `flight-landed-solid` | 4.5 | #ffffff on #0c707c **5.79** | #06101f on #3cc5cf **9.14** | #ffffff on #06525b **8.87** | #06101f on #3cc5cf **9.14** |
| `flight-departed-fg` | `flight-departed-bg` | 4.5 | #585f75 on #eceef3 **5.46** | #a3aac0 on #171e38 **7.08** | #262d4d on #eceef3 **11.55** | #d3d7e6 on #171e38 **11.43** |
| `flight-departed-fg` | `page` | 4.5 | #585f75 on #f6f7f9 **5.92** | #a3aac0 on #060a18 **8.52** | #262d4d on #ffffff **13.41** | #d3d7e6 on #000000 **14.63** |
| `flight-departed-fg` | `surface` | 4.5 | #585f75 on #ffffff **6.34** | #a3aac0 on #10172e **7.65** | #262d4d on #ffffff **13.41** | #d3d7e6 on #070b20 **13.57** |
| `flight-departed-on` | `flight-departed-solid` | 4.5 | #ffffff on #5f667c **5.70** | #06101f on #a3aac0 **8.23** | #ffffff on #262d4d **13.41** | #06101f on #a3aac0 **8.23** |

**Glass**

| Foreground | Background | Needs | Light | Dark | HC light | HC dark |
|---|---|---|---|---|---|---|
| `ink` | `glass@white` | 4.5 | #0b1230 on #ffffff **18.36** | #f4f6fb on #363c4f **10.13** | #000824 on #ffffff **19.80** | #ffffff on #2f3244 **12.64** |
| `ink-2` | `glass@white` | 4.5 | #3d4560 on #ffffff **9.46** | #c2c8db on #363c4f **6.56** | #1b2140 on #ffffff **15.69** | #e8eaf3 on #2f3244 **10.53** |
| `ink` | `glass@black` | 4.5 | #0b1230 on #d6d6d6 **12.63** | #f4f6fb on #0d1327 **17.04** | #000824 on #d6d6d6 **13.62** | #ffffff on #06091b **19.76** |
| `ink-2` | `glass@black` | 4.5 | #3d4560 on #d6d6d6 **6.51** | #c2c8db on #0d1327 **11.03** | #1b2140 on #d6d6d6 **10.79** | #e8eaf3 on #06091b **16.46** |

**Media**

| Foreground | Background | Needs | Light | Dark | HC light | HC dark |
|---|---|---|---|---|---|---|
| `on-midnight` | `glass-dark@white` | 4.5 | #ffffff on #4f546a **7.47** | #ffffff on #4f546a **7.47** | #ffffff on #4f546a **7.47** | #ffffff on #4f546a **7.47** |
| `on-midnight-dim` | `glass-dark@white` | 4.5 | #d6dbe9 on #4f546a **5.40** | #d6dbe9 on #4f546a **5.40** | #d6dbe9 on #4f546a **5.40** | #d6dbe9 on #4f546a **5.40** |
| `gold-bright` | `glass-dark@white` | 3.0 | #e8cb8c on #4f546a **4.75** | #e8cb8c on #4f546a **4.75** | #e8cb8c on #4f546a **4.75** | #e8cb8c on #4f546a **4.75** |
| `on-midnight` | `scrim@white` | 4.5 | #ffffff on #3c3f4b **10.47** | #ffffff on #3c3f4b **10.47** | #ffffff on #3c3f4b **10.47** | #ffffff on #3c3f4b **10.47** |
| `on-midnight-dim` | `scrim@white` | 4.5 | #d6dbe9 on #3c3f4b **7.56** | #d6dbe9 on #3c3f4b **7.56** | #d6dbe9 on #3c3f4b **7.56** | #d6dbe9 on #3c3f4b **7.56** |
| `gold-bright` | `scrim@white` | 3.0 | #e8cb8c on #3c3f4b **6.66** | #e8cb8c on #3c3f4b **6.66** | #e8cb8c on #3c3f4b **6.66** | #e8cb8c on #3c3f4b **6.66** |

**Board** (the same in both themes)

| Foreground | Background | Needs | Board | HC board |
|---|---|---|---|---|
| `board-ink` | `board` | 4.5 | #f4f6fb on #070b1c **18.08** | #f4f6fb on #070b1c **18.08** |
| `board-dim` | `board` | 4.5 | #aab1c8 on #070b1c **9.15** | #d5d9e8 on #070b1c **13.89** |
| `board-accent` | `board` | 4.5 | #f3c96e on #070b1c **12.47** | #f3c96e on #070b1c **12.47** |
| `board-line` | `board` | n/a | #232a48 on #070b1c **1.39** | #636b8c on #070b1c **3.73** |
| `board-ink` | `board-raised` | 4.5 | #f4f6fb on #0f1530 **16.59** | #f4f6fb on #0f1530 **16.59** |
| `board-dim` | `board-raised` | 4.5 | #aab1c8 on #0f1530 **8.40** | #d5d9e8 on #0f1530 **12.74** |
| `board-accent` | `board-raised` | 4.5 | #f3c96e on #0f1530 **11.44** | #f3c96e on #0f1530 **11.44** |
| `board-line` | `board-raised` | n/a | #232a48 on #0f1530 **1.27** | #636b8c on #0f1530 **3.42** |

## 3. Typography

Round 14 (spec 2; owner request 1, "make all typefaces similar to what Apple.com uses").

| Utility | Size (phone to desktop) / leading / tracking / weight | Use |
|---|---|---|
| `type-display-2xl` | 44–80 / 1.05 / −0.025em / 600 | The home or airport hero heading |
| `type-display-xl` | 40–64 / 1.06 / −0.024em / 600 | Landing page titles |
| `type-display-lg` | 34–48 / 1.08 / −0.022em / 600 | Page titles, section titles of landing pages |
| `type-display-md` | 28–40 / 1.1 / −0.021em / 600 | Section titles, a pull quote |
| `type-display-sm` | 24 / 1.17 / −0.019em / 600 | Card and panel titles, big numbers, letter groups |
| `type-title-lg/md/sm` | 21 / 19 / 17, 600 | Component titles |
| `type-lead` | 19–21 / 1.4 | One or two sentences under a hero or page title |
| `type-body-lg`, `type-body`, `type-body-sm` | 19, 17, 14 | Reading text (17 px body; never below 16 px on phones) |
| `type-caption` | 12 / 1.33 | Meta lines; the floor: no text is set below 12 px |
| `type-eyebrow` | 14 / 1.43 / 600, sentence case | One label over a heading group, `ink-2`, never gold |
| `type-data-xl … xs` | 24, 19, 14, 14, 12; 600 or 500, tabular | Times, gates, codes, amounts, board headers |

- **One family.** `--font-sans: -apple-system, BlinkMacSystemFont, var(--font-inter), 'Segoe UI',
  Roboto, 'Helvetica Neue', Arial, sans-serif`. Apple devices draw San Francisco from their own system
  (Text and Display by size); we never ship, embed or serve an SF file (Apple's licence forbids it).
  Every other platform draws **Inter** (SIL Open Font License 1.1): `src/fonts/inter-latin-wght-normal.woff2`,
  a 43 KB subset of the code points the content and dictionaries use (`scripts/fonts/subset-inter.py`,
  `src/fonts/inter-coverage.json`, `coverage.test.ts`), preloaded with `display: optional` and a
  metric-adjusted Arial fallback, so a late font never shifts the page. `system-ui` is not before Inter
  (it would give Windows Segoe UI and Android Roboto).
- **Retired in round 14:** Fraunces (the serif, `type-serif-*`, `font-serif`, `font-display`), Hanken
  Grotesk and Geist Mono (`font-mono`, `--font-mono`). Their files, exports and tokens are deleted;
  `src/design-guards.test.ts` fails on any of those classes under `src/`. Every page requests exactly
  one font file.
- **Figures** are the same family with `tabular-nums lining-nums` (`type-data-*`, or
  `[font-variant-numeric:tabular-nums]` since polish F2, which retired Tailwind's `tabular-nums`), so
  columns of times line up; IATA codes keep `AirportCode`.
- **At most eight sizes on a page** (A-14, `scripts/qa/type-sizes.mjs`); the clamps are exact at 390
  and 1440 px so a clamp never adds a size of its own. Tracking lives in tokens (`--tracking-*`), one
  block to adjust if SF needs it (spec D-8).
- **Buttons** are pills with 500-weight labels, 17 px at `md`, 14 px at `sm`, no capitals. **Action
  links** (`link-action`): `primary-ink`, 500, no underline at rest, underlined on hover and focus, a
  trailing chevron (0.8em) that moves 2 px right where motion is allowed; links inside paragraphs
  (`link`) keep a 1 px underline at rest (WCAG 1.4.1).
- Big type is confident, not loud: one display heading per view, a lead under it, then the work.
  Balanced wrapping on headings, pretty wrapping on paragraphs.

### 3.2 Labels without ornaments (round 14, spec 2.5 and 2.6)

A label or heading stands alone, separated by space and weight. Removed everywhere: the short gold
dash before an eyebrow, the gold diamond (concept banner, footer), the gold bar on a box's left edge,
gold `after:` underlines under figures, gold hairline rules (`rule-gold`) and the gold draw-in
animations (`draw-in`, `reveal-rule`). Replacements: an eyebrow 8 px above its heading; a current
navigation item marked by a 2 px rule in its own ink (`CanvasText` in forced colours) and
`aria-current`; a current item in a menu as the selected pill; a neutral `line` hairline only where a
boundary is needed. **Labels are never gold** (eyebrows, overlines, footer column titles). Gold marks
a thing: the gold button, gold-soft badges and chips, code pills, count badges, the journey
timeline's current step, figures on midnight. The guard (`src/design-guards.test.ts`, T-T6) checks
every class string under `src/` for the removed patterns on every `vitest` run; the rendered pages
are checked by `e2e/round14-type.spec.ts` (T-T7).

## 4. Space and layout

- 4 px base. Sections breathe: `py-section` is 56 to 112 px (`clamp(3.5rem, 2rem + 5vw, 7rem)`),
  `py-section-sm` 40 to 64 px. `Section spacing="md"` is 56 to 64 px.
- Containers: reading 42 rem, narrow 56 rem, page 77.5 rem, wide 90 rem; gutter 16 to 48 px.
- Bands separate by colour and space (page, subtle, surface, ivory, midnight, board), not by rules.
- Breakpoints: `xs` 400, `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536 px.

## 5. Radii

| Token | px | Use |
|---|---|---|
| `rounded-xs` | 6 | Badge, Kbd |
| `rounded-sm` | 10 | Small tiles |
| `rounded-md` | 12 | Input, select, tooltip |
| `rounded-lg` | 16 | Swatches, small panels |
| `rounded-xl` | 20 | Card, Callout, Demo frames |
| `rounded-2xl` | 24 | MediaCard, Popover, GlassPanel |
| `rounded-3xl` | 28 | HeroMedia inset, Dialog, Sheet |
| `rounded-pill` | 999 | Button, IconButton (round), Chip, FilterChip, Tabs, SegmentedControl, SearchField, StatusPill |

## 6. Elevation

Soft and layered: a contact shadow plus one or two ambient layers in midnight (black, stronger, in
the dark theme).

| Token | Use |
|---|---|
| `shadow-xs` | Inputs, Kbd, secondary buttons |
| `shadow-sm` | Cards, primary buttons |
| `shadow-md` | Raised cards, MediaCard, hero search |
| `shadow-lg` | Hover lift, theme glass |
| `shadow-xl` | Dialogs, popovers, MediaCard hover |
| `shadow-glass` | Midnight glass: a top highlight and a deep drop |

Three planes: the page; cards (`shadow-sm` and a hairline); floating things (`shadow-lg` to `xl`).

## 7. Motion

**Round 14 (spec 7; owner request 5, "Install motion and use it to make the web more visually
stunning motion wise").** The rules below stand, amended where marked "Round 14". The Motion library
(`motion@14.14.0`, exact pin, MIT) is imported only inside `src/lib/motion/**` (ESLint
`no-restricted-imports`); everything else imports `Reveal`, `RouteMotion`, `m`, `AnimatePresence`,
`LayoutGroup`, the tokens and `useSiteReducedMotion` from `@/lib/motion` (Server Components and
components that render `Reveal`) or `@/lib/motion/client` (Client Components that do not). Two tiers:

1. **`Reveal`** (every page): content wholly below the fold at its first observer report fades from
   0 to 1 and rises 24 px, 700 ms `EASE_OUT`, children 60 ms apart (the sixth and later together),
   when 12 % of it is in view; once. Server HTML carries `data-reveal=""` only (never an inline
   style); anything in view, reduced motion (either setting), no IntersectionObserver or WAAPI,
   `focusin`, `beforeprint`, print media and a failed animation all show it at once. Text over media
   only rises (`.on-media`). Motion's animator (`animate` of `motion/mini`, 5.9 KB) loads on demand
   when the first block hides. `photo`: a card's photograph fades up from midnight and settles from
   106 % over 1.1 s. Never on the `h1`, the hero or the LCP element; never nested.
2. **`RouteMotion features="animation" | "layout"`** (the board and the directory only): `LazyMotion
   strict` with the features chunk requested after hydration (`domAnimation` 20.6 KB for the board,
   `domMax` 36.5 KB for the directory, gzip), `MotionConfig` with zero durations under reduced
   motion. Until the chunk arrives, or if it never does, `m` elements are plain and static.

Round ten rewrote this section for client request 2 ("The pages look a bit boring, add motion where it
makes sense"). The system lives in `src/app/globals.css` (tokens in `@theme`, keyframes and the motion
block after the utilities); the reasoning, the full list of places and the measurements are in
`docs/qa/fixes/round10-motion.md`.

### 7.1 Rules

1. **Only compositor properties move**: `transform` (and the separate `translate` and `scale`),
   `opacity`, `clip-path` and `stroke-dashoffset`. Nothing animates layout, so motion cannot shift
   the page.
2. **Text never changes opacity** over photographs and midnight. Round 14 (owner decision D-4): on
   plain surfaces a below-the-fold `Reveal` fades its block in, text included; it stays in the
   accessibility tree throughout. Elsewhere words move or are uncovered (`clip-path`) at full colour, so
   contrast holds on every frame and nothing is hidden from assistive technology. Only photographs,
   rings, dots and map marks fade. (Round eleven closed the one exception round ten left: the
   network pages no longer dim whole markers, codes included; an airport that is not ready is a
   dashed outline with its code at full ink, section 17.3.)
3. **Nothing in the first viewport is hidden before it plays.** Round 14 (D-4): a `Reveal` wholly
   below the fold at its first report is at opacity 0 until it is scrolled to, focused or printed;
   anything that was in view, even by one pixel, is never hidden afterwards. The CSS `reveal-scope`
   (the network map only) keeps the old rule: it holds its first frame, fully visible. Browsers without scroll-driven animations (Firefox today),
   reduced motion and print show the final state.
4. **The first screen is not animated in.** The `h1`, the largest image and the first screen's
   words are static HTML (the static-shell rules: no clock or random values in render, no page-level
   Suspense, the `h1` never revealed by `$RC`). A hero photograph is painted from its first frame
   and only settles in scale, which neither delays the LCP nor counts as a layout shift. A block
   near the fold may still rise into place as the page opens, at full colour: CSS cannot tell "in
   view at load" from "scrolled into view", which is why the airports directory's first mosaic is
   not a reveal.
5. **Plays once, at its own pace.** Scrolling only starts a reveal; it then runs on time, so a fast
   scroll never leaves half-revealed cards and a stopped scroll never freezes one.
6. **Short, and almost nothing loops.** The only infinite animations are three small status marks:
   the live ring on boarding and final-call statuses, the concierge's thinking dots and the
   coming-soon dot, and (round 11, section 7.8) the key pages' moving heroes, which always carry a
   Pause button.
7. **Reduced motion everywhere.** Every rule sits inside
   `@media (prefers-reduced-motion: no-preference)` and
   `:root:not([data-motion='reduce'], [data-motion='reduced'])` (or the `motion-ok:` variant), so the
   system setting and the site's own Display setting each turn it off. Both reduced-motion blocks
   also set every duration token to 0 ms. Print shows the final state.

### 7.2 Tokens

| Token | Value | Use |
|---|---|---|
| `duration-instant` | 80 ms | Micro feedback |
| `duration-fast` | 140 ms | Buttons, chips, tabs, inputs; a focus ring settling in |
| `duration-base` | 240 ms | Card lift, popovers, accordion, switch, a chat bubble, a disclosure |
| `duration-slow` | 420 ms | Sheets, a board row arriving, an answer uncovered |
| `duration-slower` | 700 ms | A photograph easing in on hover |
| `duration-reveal` (2.1; 700 ms since round 14) | 700 ms | `Reveal`: a block fading and rising into place as it scrolls into view |
| `duration-crossfade` (2.3) | 160 ms | A list replaced by a filter (the board's first rows, the directory above 48 tiles) |
| `duration-flash` (2.3) | 1200 ms | A board row whose status, time or gate changed: one accent flash, `motion-ok` only |
| `duration-draw` (2.1) | 1100 ms | A line drawing itself (terminal map route, network map hub lines) |
| `duration-hero` (2.1) | 1800 ms | A hero photograph settling once as the page opens (polish 0: 2.4 s was too slow to notice) |
| `duration-drift` (2.2) | 26 s | One leg of a key page's hero drifting (section 7.8); it runs there and back, without end, until paused |
| `ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrances and hover |
| `ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Exits, a line drawing |
| `ease-settle` (2.1) | `cubic-bezier(0.16, 1, 0.3, 1)` | Long, soft landings: reveals, the hero, rows arriving |
| `ease-overshoot` (2.1) | `cubic-bezier(0.34, 1.45, 0.64, 1)` | Small marks only (map markers); never text or panels |
| `motion-rise` / `motion-nudge` (2.1; 1.5 rem since round 14) | 1.5 rem / 0.5 rem | How far a `Reveal` rises (24 px; `RISE` in `src/lib/motion/tokens.ts`); how far a bubble or menu group travels. A block may set its own rise (notice rows use 16 px) |
| `motion-rise-row` (2.3) | 0.75 rem | A board row appended by scrolling rises 12 px |
| `motion-hero-zoom` (2.1) | 1.1 | Start scale of a hero photograph (a card photograph in a `Reveal photo` starts at 1.06, `PHOTO_ZOOM`) |
| `motion-hero-exit-zoom` / `-rise` (2.3) | 1.06 / −2 rem | The home hero's picture and words as it scrolls out |
| `motion-stagger` (2.1; 60 ms since round 14) | 60 ms | Gap between siblings in a reveal (the sixth and later share the sixth's delay); board rows 30 ms (`LIST_STAGGER`) |
| `animate-scale-in`, `animate-rise-in`, `animate-sheet-*`, `animate-pulse-ring` | | Dialog and popover entrances, sheets; the breathing dot (live boarding dot, coming-soon pill) |
| `animate-live-ring`, `animate-typing-dot` (2.1) | 2 s, 1.2 s, infinite | The ring round a boarding or final-call icon; the concierge's three thinking dots |

### 7.3 How a reveal starts

Round 14: `Reveal` (`src/lib/motion/reveal.tsx`, `reveal-engine.ts`) uses two shared
IntersectionObservers. The first report decides, from the entry's own numbers (no layout read in a
layout effect): wholly below the window, the block's children are set to `opacity: 0;
transform: translateY(24px)` (transform only inside `.on-media`); otherwise it is marked done. It plays
at 12 % of the block in view (or once it has come 12 % of the window into view, for tall blocks), then
restores the children's own inline styles exactly and sets `data-reveal="done"`. A route kept by
`<Activity>` and shown again does not replay. Print: a rule in `globals.css` shows every
`[data-reveal]` and its children at full opacity.

The CSS trigger of rounds 10 to 13 (`reveal-scope`) is kept only for the network map, the
directory's map figure and the coming-soon band (their marker and route sequences): a scroll-driven
animation inside `@supports (animation-timeline: view())` flips `--reveal-play`, and a style query
holds the descendants at their first frame until then. A revealed block must never sit inside
`overflow: hidden` (a scroll container); use `overflow-clip`.

### 7.4 Classes and where they are used

| Class | What moves | Where |
|---|---|---|
| `hero-settle` | The photograph eases from 110 % to its size over 1.8 s | `HeroMedia` heroes (home, airport overview, coming-soon and network pages) and the service pages' place band (`PlaceBand`) |
| `hero-drift` (2.2) | The hero picture pushes in from 103 % to 110 % and drifts under 2 % over 26 s, there and back, until paused or out of view | The key pages' heroes (section 7.8) |
| `hero-video` (2.2) | A hero clip fades in over its poster on its first frame (700 ms, the picture only) | The four clip heroes (section 7.8) |
| `reveal-scope` | Nothing itself; starts the named classes inside it | The home network band, the network pages' coming-soon band, the directory's map figure |
| `Reveal` (2.3) | A block fades in and rises 24 px (700 ms), children 60 ms apart | Section headings (`SectionHeading`); every card grid and section below the fold on the home, airport, help, facilities, transit, parking, corporate, guides, news, notices, lounges, outlet and credits pages (`Reveal stagger`); card photographs with `photo` |
| `hero-exit` (2.3) | The home hero's picture grows to 1.06 and its words rise 32 px as it scrolls out (view timeline, transform only) | The home hero |
| Board rows (2.3) | Rows appended by scrolling or "Show 30 more" ease in (the first 8, 12 px, 240 ms, 30 ms apart; Web Animations, once per row); a filter crossfades the first 12 rows (160 ms); a changed value fades from 0.4 (200 ms) and its row flashes the accent once | `flights/board-motion.tsx` under `RouteMotion features="animation"` |
| Directory tiles (2.3) | With at most 48 tiles before and after a change, tiles glide to their new places (spring 380/38), new ones fade and scale in, leaving ones fade out; above 48 the grid crossfades | `commerce/outlet-directory.tsx` under `RouteMotion features="layout"` |
| `answer-rise` | The answer card over a place band rises from it on load (160 ms after load) | Service pages with a published answer (KLIA transport's fares card) |
| `bubble-in` | The question rises 0.5 rem and scales from 96 % (240 ms) | Concierge |
| `unfurl` | The answer is uncovered from the top (`clip-path`, 420 ms after 120 ms) | Concierge |
| `stagger-in` | The panel's groups rise one after another | Menu panel |
| `route-draw` | A `pathLength="1"` line draws from its start (1.1 s) | Walked legs of a terminal-map route (train legs keep their fade) |
| `disclose` on a `<details>` | Height eases open and closed (`interpolate-size: allow-keywords`, `::details-content`, 240 ms) | Source notes, notices, the ops status, the transit estimate, the concierge's "How answers are put together", the flight page's "More". Without support they open at once |
| `motion-ok:animate-live-ring` | A soft ring grows from the status icon every 2 s | `StatusPill live`, `FlightStatusPill`: boarding and final call only |
| `motion-ok:animate-typing-dot` | Three dots (decorative; the "Looking that up" text stays the status) | Concierge, while it thinks |
| Keyboard focus | The ring closes in from a 6 px offset (140 ms); in `@layer base` inside `:where()`, so any element's own animation wins | Every focusable element |

The network map's sequence (`.network-marker`, `.network-route` inside a `reveal-scope`) is in
section 17.4. Hover and press were in place before round ten and are kept: cards lift 2 px,
photographs ease to 104 %, buttons press to 97 %, all `motion-ok:`. Reveal keyframes use `transform`
while hover uses the separate `translate` and `scale` properties, so a hover still works after a
reveal.

### 7.5 Script-assisted motion

Round 14 adds the Motion library (above). Besides it, one client component moves its own content
with the Web Animations API, and does nothing under reduced motion (either source):

- **Transport options sort** (`src/components/transport/transport-planner.tsx`, polish 1 and 3):
  when the sort or a filter changes, each card glides from its old place to its new one (420 ms) and
  a new card rises in with a clip from its top (360 ms), from a `useLayoutEffect` (measure, commit,
  animate from the old place). No opacity.

Retired in round 14: `useArrivedRows` and the CSS `arrive-flip` split-flap (one DOM row per flight
now, eased in once by `board-motion.tsx`), `reveal-group`, `reveal-photo`, `draw-in` and
`reveal-rule`.

### 7.6 What is not animated, on purpose

- Text opacity, anywhere; the `h1`, the hero words and the first screen.
- Page transitions (view transitions between routes): they take pointer events away while they run
  and add a frame to every navigation, and this site is used against the clock.
- Parallax, background loops other than the key pages' heroes (section 7.8), a pulsing hub ring,
  numbers counting up, typewriter text. Video plays only in those heroes, muted, after the page has
  loaded, and never under reduced motion, Save-Data, 2G or (on a phone) 3G.
- The floor plan's pan and zoom animate (280 ms) only where motion is allowed; under reduced
  motion every step is instant (section 18.4).
- The board filters' and airport switchers' own responses; the "More on phones" sheet and the
  corporate navigation's `<details>` (closed by script, or with shadows the content clip would cut).
- Dialogs, sheets and popovers keep the entrances they already had.
- The logo is never animated (section 10.4).

### 7.7 Support and measured result

Firefox has no view timelines yet, so it shows every reveal's final state (no reveal, no map
sequence); the hero settle, board rows, bubble, answer, route drawing and focus still run.
`::details-content` is Chromium-only for now; elsewhere disclosures open at once. Measured in
verification round ten (R10-10, 180 loads: 18 pages, two widths, five states): every page complete
under the system's and the site's reduced-motion setting, in print and with scroll-driven animations
made unsupported; no animation set the opacity of an element with text; the `h1` was never animated.
Text over photographs at the first frame and halfway through every animation: 0 runs under 4.5:1,
lowest 5.29:1 (R10-5). The motion block measured about 1.5 KB gzip when it was added; the shared
stylesheet grew 3.2 KB gzip over the whole round, with the coming-soon, network-page and map styles
(R10-8). The transport sort glide added 504 B gzip to its route (polish 1); the board's hook was not
measured on its own.

Round eleven (R11-10, 220 loads: round ten's 18 pages and four new ones, the leadership page,
Langkawi's clip overview, Penang's drift overview and KLIA Terminal 2's plan, at two widths in the
same five states): every page complete under either reduced-motion setting, in print and without
scroll-driven animations; under reduced motion and in print **no clip attached, no drift running
and no Pause button** on any of the 132 loads; with motion allowed the five clip pages of the set
attach their clip and the five drift pages drift, each with its Pause button. 0 opacity animations
on text and 0 animations on the `h1` or its ancestors on all 220 loads.

### 7.8 Moving heroes (round 11)

Client request 2 of round eleven: "The homepage, main image need to be a motion rather than a still
frame. In fact do so for all key sites pages". Decision: muted, looping, licensed video, or, where no
suitable licensed footage exists, a slow cinematic motion of the photograph, each with a Pause
control. The code is `src/components/ui/hero-motion*.ts(x)`, the clips and the list of key pages
`src/content/videos.ts` (`HERO_MOTION`), the rules `src/app/globals.css` (motion block); the log,
the footage search and the measurements are in `docs/qa/fixes/round11.md`, "Hero motion" and
"Polish 0", and `docs/design/photography.md`, "Video (round 11)".

**Which pages.** Coming-soon pages, the service pages' bands outside KLIA transport and every other
photograph stay still.

| Key page (`HERO_MOTION` key) | Movement | Clip |
|---|---|---|
| Home (`home`) | Clip | `langkawi-coast`: the bay at Kuah, Langkawi, from a drone |
| KLIA overview (`airport:kul`) | Clip | `klia-approach`: the approach to KLIA from a passenger window |
| Langkawi overview (`airport:lgk`) | Clip | `langkawi-cenang`: Pantai Cenang beside the runway |
| Flights network page (`hub:flights`) | Clip | `klia-approach` |
| Penang, Kota Kinabalu and Kuching overviews (`airport:pen`, `airport:bki`, `airport:kch`) | Drift | No suitable licensed footage |
| KLIA transport, the place band (`transport:kul`) | Drift | No KLIA Ekspres footage on Commons |
| The six other network pages (`hub:facilities`, `hub:map`, `hub:lounges`, `hub:shop-dine`, `hub:transport`, `hub:parking`) | Drift | None of KLIA's terminals or car parks |
| The corporate home, and every other large `PageHero` with a photograph, such as the guides hub (no key: a large `PageHero` with a photograph always drifts) | Drift | The company's own airport photograph is kept |

**Two kinds of movement.**

| Kind | What moves |
|---|---|
| Clip | A licensed Commons clip (7 to 8 s; the two drone loops are played forward and back with eased 0.6 s turns, so no frame shows two viewpoints; graded like the photographs; no sound track) plays over its poster, the loop's own first frame. The poster is the page's preloaded LCP image. The clip is attached only after the window's `load`, while the hero is in view, and fades in over the poster on its first frame (700 ms opacity on the picture, never on text). Once it plays, its layer stops drifting and rests at 103 % |
| Drift | The picture pushes in from 103 % to 110 % and drifts under 2 % up and to the left over 26 s (`--duration-drift`), then back, ease-in-out, `transform` only, never showing an edge. A clip hero drifts its poster until the clip plays, or for good where the clip may not load |

**Layers.** `HeroDrift` (`hero-motion-layers.tsx`) wraps the picture, which keeps its one-off
`hero-settle` and then drifts; `HeroClip` lays the `<video>` over it, in the static HTML with no
source (`preload="none"`, its four files in `data-files`), `muted`, `loop`, `aria-hidden`, framed
like its poster (`HERO_FRAMING`, `HOME_HERO_FRAMING`). The button (`HeroMotionToggle`, the one client
component) attaches the file and plays and pauses it. The server components are wired into
`HeroMedia` (`motion` prop), the home's `HeroBackdrop`, the airport overview's `AirportBackdrop` and
the service frame's `PlaceBand` (`placeMotion`).

**Renditions.** Each clip has a desktop rendition (1280 x 720) and a phone rendition (480 x 360, 4:3,
cut at the poster's own object position so clip and poster coincide), each as VP9 WebM and H.264
MP4; the browser gets one file, WebM where it plays it. On KLIA's phone band poster and clip are
zoomed 1.25 from their bottom-left corner together (`phoneZoom`), which keeps an airline's winglet
logo out of the band. Under `HeroMedia phoneBand` (the network pages' 1.6:1 band) the 4:3 crop would
zoom in as it fades over the poster, so a phone gets the clip's `band` rendition: the whole frame at
640 x 360, the poster's own shape (round 12; it used to get the 1280 px desktop file). No phone page
requests a clip wider than 720 px (`e2e/motion-round11.spec.ts`).

**Rules.**

1. **Nothing in the first paint waits for motion.** The poster or photograph is server-rendered,
   preloaded and painted from its first frame as before; the `h1` and the words are static HTML. No
   layout depends on motion, so CLS is unchanged.
2. **The clip loads only when it should**: after `load`, in view, the tab visible, not paused, and
   never under reduced motion (the system setting or the Display setting), Save-Data, a 2G-class
   connection or a phone on 3G (`videoBlocked`, `shouldPlay` in `hero-motion-rules.ts`,
   unit-tested). Under Save-Data, 2G or a phone's 3G the poster still drifts (no extra bytes); under
   reduced motion nothing moves and there is no button.
3. **Pause is always there** (WCAG 2.2.2): a 40 px (44 px on touch) dark glass disc with a light
   pause or play icon, shown only where motion is allowed (CSS), in one place on every hero: from
   768 px the bottom right corner, 8 px above the hero's foot, with the credit pill beside it to its
   left; on a phone the top right corner of the picture's band. Where an answer card rises over a
   place band (KLIA transport's fares, from `lg`), the credit and the button sit in the band's
   corner above the card's top edge (`answerOver`), so neither is ever covered. Its name says what
   pressing does ("Pause the background video" / "Jeda video latar"; "... motion" / "gerakan latar"
   for a drift); one polite status line, at the end of `<body>` and empty until the button is
   pressed, confirms the change (a page keeps one status region in `<main>`); the choice holds for
   the session on every key page (`hero-motion-store.ts`, `sessionStorage`).
4. **It rests when nobody sees it**: out of view or in a hidden tab the clip pauses and the drift
   stops (`data-offscreen`); reduced motion switched on later hides the clip.
5. **Text over moving pictures keeps 4.5:1 on every frame**: the scrims are the photographs'
   scrims; each clip and drift was sampled frame by frame with the pixel contrast method behind every
   word that sits on it, and a clip's framing and shade are tuned like a photograph's.
6. **Credited like a photograph**: a short "Video: author, licence" line on the hero, the full credit
   on `/credits` (author, licence, the part of the original used, "Trimmed, cropped, colour-graded and
   re-encoded", "played forward and back" for the boomerangs), and a network page under a clip says
   "Illustrative video: ..." as it says "Illustrative photograph: ..." under a photograph.
7. **Small**: the button is the only client code (its look is in CSS); every desktop file is at most
   2.5 MB and every phone file under 1 MB; `public/video` stays within 15 MB (`videos.test.ts`).
8. **Print** hides the clip and the button and shows the still picture.

**Performance notes** (measured, verification R11-5 to R11-11; build 3).

- The poster or photograph is the LCP element on every moving hero and paints at first paint (the
  home: FCP = LCP = 265 ms in the observed trace). Lighthouse's simulated LCP on the photo-led pages
  is **3.06 to 3.62 s** (home 3.62, KLIA 3.32, KLIA transport 3.06), against 2.80 to 3.77 s for
  round ten measured on the same machine: the client's 2.5 s target is **not met** in this method.
  The speed log traced the floor of about 3.0 s to how the simulation charges the framework's head
  scripts to an image paint, not to the hero (`round11.md`, "Speed"); real-device filmstrips are
  still to be recorded.
- Each clip page requested exactly one video file, after `load`; Lighthouse's phone load of the
  home moves 982 KiB (round ten 634) because the 343 KB phone clip arrives while the hero is in
  view. Phone files are 0.29 to 0.35 MB, desktop files 0.81 to 1.45 MB; `public/video` holds 15
  files, 9,043,205 bytes with the posters.
- The button adds about 0.9 KB gzip of first-load JavaScript to every route that renders
  `PageHero` or `HeroMedia`, moving or not (a split would avoid it on still heroes); the motion,
  logo, plan, leadership and map rules together took first-load CSS from 37.1 to 39.4 KB gzip.
- Text over the 15 moving heroes: 6,864 run-frames, 0 under 4.5:1 once KLIA transport's covered
  credit was fixed, lowest **5.87:1**; CLS 0.01 or less while a clip arrives (`motion-round11`).

**Open, judgement** (critique 11-1, issues 2, 5, 10 and 12): the home clip still whips into its turn
and rewinds every 8 s; the Flights network page sends a phone the 808 KB desktop clip; KLIA's
desktop clip is soft (upscaled from Commons' 854 px transcode) and shows a winglet tip; the home
hero carries a lot of interface over a clip seen only in a strip at 1440 px. Eleven of the fifteen
key pages drift a photograph until Malaysia Airports' own footage replaces them (add the clip and
point its `HERO_MOTION` key at it).

## 8. Imagery

- Real, licensed photographs from the library in `src/content/images.ts` (Wikimedia Commons, free
  licences, credited on the credits page). Convert an entry with `toMediaImage(entry, lang)`
  (`src/components/ui/media.ts`): it picks the alt text for the language, the focal point, the blur
  placeholder and, for a hero, a short credit line.
- Always `Photo` (or, where a client component needs it, `next/image`) with `fill` inside a box whose
  size is reserved (aspect ratio or minimum height), so nothing shifts while a picture loads. Only the one hero per page is preloaded.
- Words over a photograph sit on a scrim (`scrim-behind`) or a glass panel. Never rely on the
  picture being dark.
- Decorative when the words beside it say it all (`toMediaImage(entry, lang, { decorative: true })`),
  otherwise the library's alt text in the page language.
- The style guide shows synthetic sample images until the library has photographs, plus a white
  high-key test image as the worst case for the scrims.
- Line vignettes and woven motifs (section 10) stay for empty states, maps and quiet edges, never
  as substitutes for photographs.
- Moving pictures (round 11) follow section 7.8: a clip always has a poster from the same frame,
  and that poster is the page's one preloaded image. The leadership portraits (section 19) are
  Malaysia Airports' own published photographs, kept outside the Commons library and never used
  as heroes.

### 8.1 Photographs on coming-soon and network pages (round 10)

Round ten took the library from 30 to 46 photographs (`docs/design/photography.md`). A coming-soon
page (section 16) opens on a photograph chosen by `comingSoonImage(slug, section)` in
`src/components/coming-soon/coming-soon-model.ts`, in this order:

1. **The airport's own place.** A per-section choice of the airport's terminal or the place it
   serves where the library has several (`OWN_IMAGES`: Langkawi and Kuching; for shops and food,
   George Town for Penang and satay for Kota Kinabalu), then the airport's own hero photograph where
   it shows that airport.
2. **A place near the airport** (`nearbyPhotos`), never an airport: photographs of the place the
   airport itself serves first (Bario's rice fields, Mulu's caves, the Melaka River); otherwise the
   two nearest places within 150 km (`CLOSE_KM`); otherwise the one nearest within 250 km
   (`NEAR_KM`). A photograph stays on the airport's side of the country: west or east of the
   Titiwangsa range on the peninsula (the east-coast airports Kota Bharu, Kuala Terengganu, Kuantan,
   Redang and Tioman have their own four photographs), Sabah with Labuan, Sarawak. An island or coast
   airport (`AIRPORT_SETTINGS`) takes only photographs of a suitable kind: an island airport islands
   and coasts. The two nearest places alternate across an airport's sections.
3. **Shops and food** at a town airport with no photograph of its own place: nasi lemak or satay,
   alternating along the network so that neighbours differ.
4. **Nothing near:** the aviation photograph `wing-window`, which shows no particular airport.

The choice is made once, in a fixed order, so every build gives the same pages. A unit test keeps
any one hero photograph under a tenth of the coming-soon pages, and no page ever shows another
airport's photograph as its hero. Round 11: a Sarawak airport whose only near place is another
airport's own place (Kapit's wharf) takes it in turn with the nearest other place within 250 km
(Mukah: the Niah Caves) or the aviation photograph (Sibu) (`sarawakTurns`). When the photograph is not of the airport's own terminal, the hero says so in words
under the lead: "Illustrative photograph: …" or, for a place, "Illustrative photograph of the
region, not of the airport: …" (Malay "Gambar hiasan …"). The credit stays on the photograph.

- **"Where this page is ready" cards** (coming-soon pages; round 11, `elsewhereCardImage`,
  `CARD_TURNS`): each ready airport's card takes that airport's own photographs in turn across the
  pages, in network order, so every build gives the same pages and no page shows one photograph
  twice (hero and cards together). The turns are section-aware (Polish 0, `CARD_TURNS.only`):
  KLIA's shops-and-food cards turn through the terminal buildings, its parking and transport cards
  through the KLIA Ekspres, the kerbside roof and the aerial view; Penang's street stall stays on
  shops and food. A unit test keeps every card photograph under 25 % of the pages
  (`coming-soon-photos.test.ts`). Round ten showed KLIA's jets on 251 of 269 pages (92.6 %).
- **Network-page cards**: `cardImageFor(slug, section)` shows the airport's own place only, chosen
  per section for Penang, Langkawi, Kuching, Kota Kinabalu and KLIA (`CARD_IMAGES`); other airports
  use their directory crop, and an airport without one gets a midnight gradient with the section's
  line icon.
- On every card the words sit on `scrim-behind` with `--scrim-behind-fade: 2rem`, so the scrim
  stays behind the words and the rest of the photograph stays clear.
- **Network-page heroes** (`HUBS` in `section-hub.tsx`): one photograph per page, all
  illustrative and credited.

  | Page | Photograph |
  |---|---|
  | Flights | Aircraft at KLIA Terminal 1 by day (`aircraft-terminal-1`) |
  | At the airport | KLIA Terminal 1 roof (`klia-t1-roof`) |
  | Terminal maps | KLIA control tower (`klia-tower`) |
  | Lounges | KLIA Terminal 1 canopy (`klia-t1-canopy`) |
  | Shops and food | Nasi lemak (`nasi-lemak`) |
  | Transport and parking | KLIA Terminal 1 across the airfield (`klia-t1-airfield`) |
  | Parking | KLIA Terminal 1 from the air (`klia-t1-aerial`) |

- **On phones** these heroes use `HeroMedia phoneBand`: the photograph is a clear 240 px band
  above the words, which start on midnight under it (section 13, phone hero order).

Measured (verification R10-5, judgement kept apart): one page for each of the 35 distinct hero
photographs of the coming-soon and network pages, plus both shops-and-food network pages, in both
languages, four themes, 390 and 1440 px: 4,268 text runs, none under 4.5:1, lowest 6.39:1.

Measured in round eleven (R11-11, the 269 English coming-soon pages): the most used card photograph
is Khoo Kongsi on 60 pages (22.3 %), KLIA's most used `klia-t1-aerial` on 55 (20.4 %); 0 pages repeat
a photograph; Kapit's wharf opens 21 pages (7.8 %, was 27); the aviation photograph still opens
Pangkor's 8, Labuan's 6 and Sibu's 3 pages. Judgement (critique 11-1): Penang's heritage
photographs on its terminal-map, lounges and facilities cards, and a KLIA shops card showing the
terminal rather than shops, are the library's limits (`docs/design/photography.md`).

## 9. Status, provenance and demonstration data

### 9.1 Flight status

`StatusPill` is the v2 status: words, an icon (or a dot) and a colour tuned for the status, as a
soft pill for lists and boards or a solid pill for the one status that matters most on a view.
`flightStatusPill(status)` maps the flight model to a tone and variant (final call is solid
boarding blue). `live` adds a breathing ring to the dot (or, since round 10, round the icon) for a
time-critical state: boarding and final call on the board and flight pages (off with reduced
motion). In high contrast and forced colours the pill gains a border. `FlightStatusChip`
(`src/components/common`, shape-coded v1 chip) remains on the live board until the page designers
move it to `StatusPill`; the style guide shows both side by side for every status.

A delayed time shows the old time struck through beside the new one; a cancelled row is dimmed but
keeps its status.

### 9.2 Provenance tags

| Kind | Form | Icon | Meaning |
|---|---|---|---|
| Official | Solid ink | Badge with check | From the airport, an airline or a government body |
| Estimated | Outlined | Calculator | Our calculation or a typical value |
| Suggestion | Tinted | Light bulb | An optional idea |
| Demonstration | Pale amber with fine threads | Flask | Simulated for this prototype |

One provenance tag per item; the legend appears where tags are first introduced.

### 9.3 Demonstration data

Anything from the demo providers sits under the `DemoDataBanner` with the sentence "Do not use this
data to plan travel". In v2 it is quieter (pale amber, fine threads, the same words); it is never
hidden or removed, and the "Concept prototype, not official" notice stays in the header.

### 9.4 Facts, sources and gaps

A published value appears as a `KeyFact` with its provenance tag and a `SourceNote`. A missing fact
says so with `NotPublished` and points to the official channel. Never a guess.

## 10. Illustration and pattern

### 10.1 The vignette family

One family of line drawings, 320 by 180, drawn with a 1 px stroke in the current text colour, a
fainter second weight for texture and a single gold detail per drawing. Because they use
`currentColor` and fill overlaps with the ground token, the same drawing is correct in the light
theme, the dark theme and high contrast.

| Key | Subject |
|---|---|
| KLIA Terminal 1 | The canopy columns of the main terminal, like trees holding up the roof |
| KLIA Terminal 2 | The long folded roof, the control tower and an aircraft on stand |
| Penang | The cable stays of the bridge across the strait, hills behind |
| Kota Kinabalu | The ridgeline of Mount Kinabalu with the sun beside it |
| Kuching | Rainforest canopy along the Sarawak River |
| Langkawi | The islands of the archipelago and the sun on the water |
| Subang | A turboprop seen head-on, for the city airport's regional flights |
| Generic | A control tower, a low terminal under one arched roof, hills and the runway |
| STOLport (round 10, `kind="stolport"`) | Forested hills, a short grass strip with its threshold marks, a windsock in gold and a single-storey terminal under a pitched roof; no control tower, which these airstrips do not have. Used for every STOLport without a drawing of its own (Bario, Mulu, Marudi and the others), for example on the coming-soon plan band |

Rules: one vignette per card or header; never behind text; never recoloured per airport; new
airports get a drawing in the same grammar (one subject, horizon line, one gold detail) or the
generic one. Vignettes are decorative: the airport's name is always in text beside them.

### 10.2 Patterns

| Pattern | What it is | How it is used |
|---|---|---|
| Pucuk rebung rule (retired in round 14) | "Bamboo shoot": the row of triangles found on the borders and head panel of songket and batik cloth | Was a 6 px gold hairline under a hero or card and a 20 px band edge (the careers band). Round 14 (spec 2.6) retired it with every other gold rule: no gold line beside a label or on a box's edge. |
| Bunga tabur field | "Scattered flowers": small isolated motifs strewn across the field of a songket | A faded field of four-point stars in one corner of a hero (`TaburField fade`). Low opacity, never behind text. |
| Mengkuang weave | The over-and-under plait of pandanus-leaf mats and baskets | A fine texture in the corner of the board or an ink band (`WeaveTexture`). |

### 10.3 Cultural respect

Songket is a living craft; it was inscribed on UNESCO's Representative List of the Intangible
Cultural Heritage of Humanity for Malaysia in 2021. These motifs are borrowed with care.

Do:

- Use the motifs as fine, single-colour structure (a border, a field, a texture), the way they
  work in the cloth itself.
- Keep them small, quiet and at the edges. One motif per view is usually enough.
- Name them correctly (pucuk rebung, bunga tabur, anyaman mengkuang) in documentation and credits.
- Draw identity from place: the architecture of each terminal and the landscape around it.

Avoid:

- The Jalur Gemilang, the national coat of arms, state flags or crests, and royal insignia.
- Solid royal yellow fields. Yellow carries courtly associations in Malay tradition; our gold is a
  metallic thread used as a hairline only.
- Religious calligraphy, mosque or temple silhouettes, or sacred symbols as decoration.
- Ceremonial designs that carry ritual meaning or belong to a specific community, such as pua
  kumbu and other Bornean ritual textiles or tattoo motifs, used as generic ornament.
- Clip-art shorthand: hibiscus stickers, wau kites, tropical fruit, costume figures.
- Enlarging, recolouring in several colours, animating or tiling the motifs across a whole page.
- Implying that one community's craft stands for the whole country. Malaysia is plural; where a
  page is about a specific place, draw from that place.

Before production use the motif drawings should be reviewed by a Malaysian textile or cultural
adviser, and the logo's use checked against MAHB's own brand guidelines (round 10 uses the logo at
the client's request; see 10.4).

### 10.4 Logo (round 10; full colour only since round 11)

**Client decision (round 10, request 3: "Add mahb logo instead of made up one"):** the prototype's
original mark (pucuk rebung chevrons under a gold lozenge, with a Fraunces wordmark) is retired and
the Malaysia Airports logo is used in its place, in this private concept presentation only. The
name and logo are trademarks of Malaysia Airports Holdings Berhad. Three things stay on every page
because of that:

- the "Concept prototype, not an official Malaysia Airports website" banner in the header;
- the footer's trademark line (`footer.trademark`): "The Malaysia Airports name and logo are
  trademarks of Malaysia Airports Holdings Berhad, used in this private concept presentation";
- the logo's own entry on /credits, with the source file linked and Malaysia Airports named as owner.

**Files.** `MahbLogo` (`src/components/art/mahb-logo.tsx`) shows one of two vector traces of the
official PNG (malaysiaairports.com.my/Logo.png), kept in `src/components/art/mahb/` (round ten had
four; the two reversed files were deleted in round eleven):

| File | Version | Artwork (SVG units) |
|---|---|---|
| `mahb-logo.svg` | Full colour, in the three colours sampled from the PNG: orange `#F26D24` (the tower), blue `#1664A8` (the runway and "AIRPORTS") and black `#231F20` | 5496 x 2059 (13,135 bytes, 5,225 gzip) |
| `mahb-symbol.svg` | Symbol in full colour: the tower and aircraft alone | 1644 x 2059 |

Each colour layer was traced on its own (potrace, then svgo) and compared with the PNG: every layer
scored 0.991 to 0.993 on soft overlap and on hard overlap at 4x, against a 0.98 target (orange is
0.956 at a hard 1x threshold, an artefact of its half-pixel edges that untouched potrace output
shares). Method and measurements: `docs/qa/fixes/round10-brand-map.md`.

**Which version (round 11, client request 3: "Some strapline that shows mahb logo is white, make
it consistently the dark blue color").** Only the official full-colour logo is used, always on a
solid white surface, never the white reversed version and never on glass, a tint or a photograph.
Round 10's reversed version (white lettering, orange tower) and its two files are retired. On white
the logo's colours measure: near-black 16.3:1, blue 6.1:1, orange 3.0:1 (the official artwork; its
orange is 2.8:1 already on 97 % white, so the logo never sits on glass or a tint, only on solid white).

- **On white surfaces** (the light theme's header bar, menu sheet, the global 404's header) it sits
  directly on white.
- **On dark surfaces** (the midnight footer, the dark theme's header and menu, the Open Graph card)
  it sits on a white plate: the `logo-plate` token (`#ffffff` in every theme and scope, kept white
  in forced colours), with the plate's padding as the clear space. `<MahbLogo plate>` gives a
  plate in both themes, `plate="dark"` in the dark theme only (same padding in both, so nothing moves).
- **The header** turns the home link into a white tab the full height of the bar, with rounded
  lower corners (`MAHB_LOGO_TAB`): 12 px of white above and below the 44 px logo (10 px around the
  36 px phone logo), so the clear space holds inside the bar. In the light theme the bar is 97 %
  white and the tab all but vanishes, and the logo lines up with the page's left edge; in the dark
  theme the bar stays midnight and the tab hangs from the prototype strip.
- **Symbol** where the full logo will not fit: the favicon and app icons, and the header when a
  narrow screen or 200 % text needs the room.

**The header bar (round 11).** White (light theme) or midnight (dark theme) frosted glass at 97 % or
92 %, solid under "reduce transparency" and high contrast; words and controls take the page's own
ink (the bar is no longer an `on-media` scope). Secondary ink on the light bar is 8.8:1 even over
pure black; the mark under the current section is a 2 px rule in `ink` since round 14 (spec 2.6; it was `gold-ink`), `CanvasText` in forced colours. The bar no longer turns
transparent over the top of the home hero: the words need its ground. The prototype strip above it
stays midnight in both themes.

**Where each is used.**

| Place | Version | Size |
|---|---|---|
| Header (`site-header.tsx`) | Full colour on the white tab (`MAHB_LOGO_TAB`) | 44 px tall from `sm`, 36 px on phones (`h-9 sm:h-11`); not lazy, so React preloads it (5.2 KB gzip) |
| Header, narrow (container under 21 rem with no airport chosen, or under 14 rem: 320 px or 200 % text) | Symbol on the white tab | 36 px |
| Phone menu panel (`panels.tsx`), beside Close | Full colour; white plate in the dark theme (`plate="dark"`) | 40 px, lazy |
| Footer (`site-footer.tsx`) | Full colour on a white plate | 48 px with 12 px padding, lazy |
| Global 404 (`not-found-content.tsx`) | Full colour on the white tab | 36 to 44 px; the `[lang]` 404 and offline pages use the shell's header |
| /credits | Full colour on a white plate with a hairline | 40 px, decorative (`alt=""`) because the heading beside it names it |
| /design-system specimen | On white, on a plate over midnight, and the symbol at 24, 40 and 64 px | |
| Favicon (`favicon.ico` 16, 32, 48; `icon.svg`) | Colour symbol on a white rounded tile | 30 of 32 units tall, so the tower still reads at 16 px |
| App icons (`icon1.png` 192, `icon2.png` 512) | Colour symbol on a white rounded tile with a hairline | 372 of 512 |
| `apple-icon.png` (also the manifest's maskable icon) | Colour symbol on full-bleed white | 300 of 512, inside the safe zone |
| Open Graph image (1200 x 630) | Full colour on a white plate on midnight, beside the network map | 64 px with 16 px padding |

The icons and the Open Graph image are regenerated by
`src/components/platform/assets/render-brand-assets.mjs` (run it only when the logo, the colours or
the tagline change).

**Rules.**

- Size by height (`className="h-10"`); the width follows the artwork. The `<img>` carries the
  artwork's width and height, so it causes no layout shift.
- Clear space: at least a quarter of the logo's height on every side.
- Never recolour, stretch, crop, redraw, outline, add effects to or animate it (section 7.6). Never
  set it in a lockup with other words; the tagline stays a separate line of text.
- The image is named "Malaysia Airports" (`MAHB_LOGO_NAME`). Every home link keeps its own name,
  "Malaysia Airports home" (`shell.homeLabel`); use `alt=""` only where a heading or link beside it
  already names it.
- Before any use beyond this private presentation, check every use against MAHB's own brand
  guidelines (section 10.3). This prototype has not seen them.

**Measured** (verification R11-11, build 3): the build's static media hold two logo files whose
fills are exactly `#f26d24`, `#1664a8` and `#231f20` (no white); the 910 static HTML files hold 5,164
references to `mahb-logo` and 1,728 to `mahb-symbol` and none to any other logo file; header words
and controls keep 8.86:1 or more on the light bar and 9.71:1 on the dark bar over their worst
backdrop (fix log); axe 0 in both themes. Judgement (critique 11-1, logo 9.0 of 10): correct to the
brief; the dark theme's hanging white tab reads slightly like a sticker. The orange of the official
artwork is 3.0:1 on white and cannot be raised without recolouring the logo, which is not allowed;
its meaning rests on the lettering (16.3:1 and 6.1:1).

## 11. Component inventory

States shown on the style guide page: default, hover, focus (static example), disabled, loading,
selected, error. Props did not change in v2 except where a new variant or primitive is listed.

### 11.1 Primitives (`src/components/ui`)

| Component | v2 look | Usage rules |
|---|---|---|
| Button | Pill. `primary` solid midnight; **`gold`** (new) solid gold; `secondary` frosted surface glass with a hairline; **`glass`** (new) smoky midnight glass over photographs; `ghost` brand text; `quiet` text; `danger`. Presses to 97 % (`motion-ok`). | One `primary` or one `gold` per view, never both side by side. sm 36 (44 on touch), md 44, lg 52. |
| IconButton | Round. Variants ghost, secondary, primary, quiet, **glass** (new). | A text label is required; `pressed` for toggles. |
| Card | 20 px corners, hairline and soft shadow; `outline` (default), `raised`, `sunken`, **`glass`**, **`midnight`** (new). Interactive cards lift 2 px. **`CardMedia`** (new): the image slot, full bleed at the top, reserved aspect, eases in on hover. | An interactive card is one link (the title) stretched over the card. |
| **MediaCard** (new) | A photograph (4:5 by default) with its title, eyebrow, description and footer over it on a content-relative scrim; lifts and eases in on hover. | `href` makes the whole card one link named by the title. `meta` for one provenance tag or chip. Grows instead of clipping when words need room. |
| **HeroMedia** (new) | Full-bleed photograph through `Photo` (a server-rendered `<img>` with the same `srcset` as `getImageProps`, so it ships no image JavaScript; redesign 3) with `preload`, focal point, scrim (`bottom`, `left`, `full`, `none`), reserved height (`tall`, `medium`, `short`), optional inset with 28 px corners, quiet credit. | One per page, the only preloaded image. The content is an `on-media` scope. The heading stays in the static HTML. |
| **GlassPanel** (new) | `tone="auto"` theme glass or `tone="dark"` midnight glass, 24 px corners by default. | For tools over photographs (flight search, next departure, quick actions). Solid in high contrast and with reduced transparency. |
| **StatusPill** (new) | Soft or solid pill in seven flight tones, icon or dot, optional `live` ring and `detail`. | Use `flightStatusPill(status)`. Words always present. |
| Chip / FilterChip | Soft pills; status chips keep a faint tinted edge (full border in high contrast). FilterChip: white pill, ink pill when pressed, with a tick. | `Chip` is a static tag; `FilterChip` a toggle with `aria-pressed`. |
| Badge | 6 px corners, mono. | Counts, codes, levels. |
| Tabs | App-like pills on a soft track; the active tab is an ink pill. Scrolls sideways with an edge fade. | Views of the same subject. |
| SegmentedControl | Pills on a soft track; the chosen option is an ink pill; wraps to rows when words do not fit. | 2 to 4 exclusive choices (native radios). |
| Input, NativeSelect | 48 px, 12 px corners, inset icon, 3:1 boundary, soft shadow. | Visible label unless the context labels it; hints and errors under the field. |
| SearchField | A pill with an inset icon: `md` 44 px (dense screens), `lg` 56 px (64 px from `sm`) with a deeper shadow for heroes; a trailing pill button fits inside. | Clear button once there is text; a short placeholder for narrow fields. |
| Switch | Pill track, shadowed thumb, tick when on. | Immediate settings only. |
| Callout | 20 px corners, soft tinted fill, the tone's icon in a round badge. | In-page messages; tone by icon and words too. |
| Accordion | Larger titles (18 px), 64 px rows, a round chevron button that turns. | Secondary detail only. |
| Dialog / Sheet | 28 px corners; modal scales in; the sheet is a bottom sheet with a grabber on phones and a floating side panel inset 12 px on wider screens. | Focus trapped and returned; Escape closes. |
| Popover, Tooltip | Popover 24 px corners, `shadow-xl`, scales in; tooltip 12 px corners on inverse. | Tooltips are hints, never required reading. |
| Table, DataList | Hairlines, a soft fill on row hover. | Section 12. |
| Timeline | The current step has an ink ring with a soft halo; upcoming threads are dotted. | Journey steps. |
| Stat, Skeleton, Separator, Kbd, Section, Container | Stat labels in caption weight; skeletons on `fill`; Separator `hairline` and `strong` (round 14: the `gold` and `rebung` variants are retired); Section tones **`ivory`** and **`midnight`** (new), bands without rules. | Skeletons are hidden from assistive technology; one status message per loading region. |

### 11.2 Domain components (`src/components/common`)

Owned by the page and shell teams; they inherit the v2 tokens automatically. Breadcrumbs,
SectionHeading, QuickAction, NoticeCard, ProvenanceTag (and `ProvenanceDefault`, "[Official] unless
marked otherwise", 14 px ink since round 15), SourceNote, KeyFact, NotPublished, DemoDataBanner,
Freshness (one inline run since round 15), FlightStatusChip, TerminalBadge, AirportCode, LocalTime,
EmptyState, LocaleLink, ExternalLink and TranslationNotice keep their behaviour. Round 15 retired
PageHeader, ProvenanceLegend (BU-6c: no legend outside About this prototype), AllDetails,
MoreOnPhones and PrototypeGapsLink; the round-15 shared parts are in section 11.5.

### 11.3 Added in round 10

| Component | Where | Usage rules |
|---|---|---|
| **MahbLogo** (`src/components/art/mahb-logo.tsx`) | Header, menu, footer, 404, credits, design system | Always full colour (round 11). `plate` (`true`, `'dark'` or none) and `plateClassName` for its white plate; `MAHB_LOGO_TAB` for the header's white tab; `variant` `full` or `symbol`; `alt`; `lazy` off the first screen. Section 10.4. |
| **NetworkMap** (`src/components/airport/network-map.tsx`) | Airports directory (`codes="all"`, `linkMarkers`), home network band, network pages' coming-soon band | Two `<svg role="img">` panels with alternative text; `highlight` for a subset, with `dim="filter"` (the rest at `dimOpacity`, default 0.22, their codes hidden until lit) or, since round 11, `dim="soon"` (the rest as dashed outlines, codes at full ink). Never interactive on its own: the list beside it is the control. Section 17. |
| **NetworkMapBackdrop** (`network-map-backdrop.tsx`, server only) | Passed to `NetworkMap` as `backdrops` | Draws the coastlines with `<use href>` into the static coast file, so they are in neither the HTML nor the JavaScript. |
| **ComingSoonPage**, `ComingSoonRoute` (`src/components/coming-soon/coming-soon-page.tsx`) | Every airport section route without content | Server only. A section route renders `ComingSoonRoute` when the airport has no page of its own: the coming-soon page for a known airport, the 404 otherwise. Section 16. |
| ~~SectionHub~~ (`section-hub.tsx`) | Retired in round 15 | The network pages became one-screen pickers (`SectionPicker`, section 16.3). |
| **ComingSoonBadge** | Coming-soon heroes | A gold pill with a breathing dot (`motion-ok:` only). Words always present. |
| **HeroMedia** `phoneBand` (new prop) | Coming-soon and network pages | On phones the photograph becomes a clear 240 px band above the words, which start on midnight. Section 13. |
| **AirportVignette** `kind="stolport"` (new drawing) | STOLports without a drawing of their own | Section 10.1. |
| `Reveal`, `RouteMotion` (round 14), `reveal-scope` and the other motion classes | Section 7 | `Reveal` never on the first screen or nested; a CSS-revealed block never sits inside `overflow: hidden`. |

### 11.4 Added in round 11

| Component | Where | Usage rules |
|---|---|---|
| **HeroDrift**, **HeroClip** (`src/components/ui/hero-motion-layers.tsx`, server) | Inside `HeroMedia` (`motion` prop), the home's `HeroBackdrop`, `AirportBackdrop` and the service frame's `PlaceBand` (`placeMotion`) | Only on the key pages `HERO_MOTION` lists. `HeroDrift` wraps the picture; `HeroClip` writes a sourceless, muted, looped, `aria-hidden` `<video>` over its poster. `phoneCrop={false}` under a `phoneBand`. Section 7.8. |
| **HeroMotionControl** (`hero-motion.tsx`, server) and **HeroMotionToggle** (`hero-motion-toggle.tsx`, the one client component) | Every moving hero | The Pause/Play button and its names in both languages; attaches and plays the clip under the rules of `hero-motion-rules.ts`; one per hero, in the corner section 7.8 fixes; its status line is portalled to the end of `<body>`. |
| **LeaderCard** (`src/components/corporate/leader-card.tsx`, server) | `/corporate/leadership`, About, the corporate home | `variant="lead"` for the Chairman and the Managing Director, `compact` for the rest; portrait or monogram, name and title as published, appointment date, committees, biography button. Section 19. |
| **BioToggle** (`bio-toggle.tsx`, client) | Every leader card | A button that opens the biography in a modal `<dialog>` sheet named by the person; the text is server-rendered inside the closed sheet. Section 19. |
| **MapCanvas** (`src/components/map/map-canvas.tsx`, client) | Terminal maps with a floor plan | The drawn level: areas, markers, labels, badges, route; pan and zoom by pointer, touch and keyboard; one tab stop for the markers. Section 18. |
| **PlaceList**, **PlaceDetails**, **MapLegend** `floorPlan` (`place-list.tsx`, `place-details.tsx`, `map-legend.tsx`) | The same pages | The synchronised list (the screen-reader path to every place), the details card with the precision words and the source, and the key for area kinds. Section 18. |
| Zone badge ("+22 places") | Plan areas whose places are not all named | A pill in the surface colour with a strong hairline; a tap zooms to the area; a pointer convenience, never the only way to a place. Section 18.4. |
| "Ready now" panel | Coming-soon pages of airports with one or two ready pages | A tinted panel (`page-subtle`) beside "Where this page is ready" from `lg` (a 24 rem column), instead of a lone wide card. Section 16.2. |

### 11.5 Added in round 15

Shared parts are S0's (`src/components/common`, frozen after S0); the navigation parts are the
shell's and the airport team's. Every one is server-rendered unless marked "client".

| Component | Where | Usage rules |
|---|---|---|
| **HeaderMenus** (`shell/header-menus.tsx`, client) | Desktop header, from 60rem (English) / 70rem (Malay) | Four disclosure buttons (`aria-expanded`, `aria-controls`), never ARIA menus. Each panel is a `<nav>` named after its button, rendered from `menuModel(id)` and hidden in the server HTML (every item a plain link). Click, Enter or Space open; a mouse opens after 150 ms and closes 300 ms after leaving; Escape, outside click and Tab past the last item close and return focus. At most 3 columns and 9 items a column; the first column in `type-display-sm`. Section 24.2 |
| **MenuSheet** (`shell/menu-sheet.tsx`, client) | Phone bar's Menu | A modal sheet in two levels: level 1 (airport row, 4 menu titles with a preview line, More from Malaysia Airports, About this site, the other language), level 2 one 52 px header row ("‹ Menu", title, close) and 48 px single-column rows. Focus trapped, page `inert`, Escape closes, "‹ Menu" returns focus to its row. Section 24.5 |
| **FooterDirectory** (`shell/footer-directory.tsx`) | Every page | Six columns from `footerModel()`; one `[data-footer-directory]` per width: columns from 48rem, closed `<details>` per column on phones (≤ 700 px folded). The `[data-legal]` paragraph is its only small print. Section 24.6 |
| **AirportSwitcher** (`shell/airport-switcher.tsx`, client) | Header | Three states: "Choose airport" (opens the chooser), "KLIA · Sections" off airport pages with an airport chosen (opens `SectionsSheet`), a quiet "Change" on airport pages (opens the chooser). Choosing navigates (D-7) |
| **LocalNav** (`airport/local-nav.tsx`, client) | Every airport page (`[airport]/layout.tsx`) | `nav[data-local-nav]`, 48 / 52 px, sticky: the place's name to its hub, **Sections**, and from 48rem a Flights pill. No code chip, no tabs. A directory-only airport has no Sections button. Section 24.3 |
| **CorporateLocalNav** (`corporate/corporate-local-nav.tsx`, client) | Every corporate page, the overview included | "Malaysia Airports" and Sections (the 9 pages and the official site). The same bar rules (`:is(.local-nav, .corp-nav)` in `globals.css`) |
| **SectionsSheet** (`airport/sections-sheet.tsx`, client) | The local nav's Sections, the airport button off airport pages | Overview, `airportNav(slug)`'s tiles in display order, Meeting someone where that page exists, Change airport; the current page `aria-current`. A modal sheet on phones, a panel under the bar on desktop. The same list as the hub's grid. Section 24.4 |
| **TileGrid** / **Tile** (`common/tile-grid.tsx`) | Home grid, hub grids, Sections panel, Help, Company overview, Travel guides | Icon over name, nothing else. 3 columns on phones, 88 px tall (106 px with `lines={3}`); `desktop="row"` one row from 64rem, `desktop={3}` three columns. Equal heights; a name breaks only at its soft hyphen, or inside a word when the tile is under three of its ems. `aria-label` only when the name differs from the visible label ignoring soft hyphens |
| **AnswerList** / **AnswerRow** (`common/answer-row.tsx`) | Good to know, meeting rows, contact rows | One card of rows; the fact is the link; at most one tag under it; a chevron |
| **SourcesDisclosure** (`common/sources-disclosure.tsx`) | Every page with facts | `<details data-sources>`, closed: "Sources and dates (n)", the sources grouped by the page's headings, a `#labels` link and the airport's gaps link. One per page (BU-6c) |
| **PageCredits**, `creditAnchor` (`common/page-credits.tsx`, `credit-anchor.ts`) | End of a page with CC BY / BY-SA assets | One line naming every such asset, or "Photo credits for this page ›" to its `/credits#for-{page}` group. Nothing is printed on a photograph (D-4) |
| **PageType** (`common/page-type.tsx`) | Each layout or page | Sets `<html data-page>` (`home`, `notices`, `airport`, `directory`, `corporate`) for scroll padding and the scroll-away header |
| **DeparturesPreview** (`flights/departures-preview.tsx`, client) | Home (follows the chosen airport, else KLIA), every hub | Heading, one Demo line, 5 board rows, "All {airport} departures ›". At most once per page (BU-6g). `demoLink={false}` where the hub's "Not in this prototype yet" line is the page's third link to About this prototype |
| **SectionPicker** (`coming-soon/section-picker.tsx`) | `/flights`, `/map`, `/facilities`, `/transport`, `/parking`, `/shop-dine`, `/lounges`, `/transit` | h1, "Choose an airport.", equal tiles with one value line (a count of what the site lists, untagged), one plain sentence for the rest. `/flights` adds the compact flight field, six tiles and the other boards as rows on the next screen. Section 16.3 |
| **MeetingRow** (`airport/meeting-row.tsx`) | Hub grids, Sections panel | "Meeting someone at {airport} ›", one full-width row under the tiles, only where `hasMeetingPage` |
| **NavigationSample** (`design-system/navigation-sample.tsx`) | `/design-system#navigation` | The specimens of section 24, drawn from the site tree (no live `data-local-nav`, `data-sections-panel` or `data-footer-directory`) |

## 12. Data density

Operational data follows the board language everywhere, not only on the board.

| Token | Height | Use |
|---|---|---|
| `h-row` | 52 px | Default rows: boards and anything tapped on a phone |
| `h-row-dense` | 40 px | Desktop reference tables (fares, rates, directories) |
| `h-row-compact` | 32 px | Read-only reference tables |
| `h-chip` | 28 px | Chips, status chips (StatusPill sm 24, md 32, lg 40) |
| `h-badge` / `h-badge-sm` | 24 / 20 px | Terminal badges, counts |
| `h-touch` | 44 px | Minimum primary touch target |

- Times, gates, flight numbers, codes and amounts are mono with tabular figures; amounts and
  durations are right-aligned; text is left-aligned.
- Table headers are 11 px mono capitals in `ink-3`; rows are separated by hairlines, not zebra
  stripes; the hovered row tints.
- Real table markup with a caption and scoped headers. A table that cannot fit sits in a labelled,
  keyboard-focusable scroll region; the page itself never scrolls sideways.
- **Boards reflow instead of scrolling.** Below about 56rem of available width a board row becomes
  a stacked row: time on the left; destination and flight on the right; terminal, gate and status
  beneath. The switch is a container query, so it also responds to the text-size setting.
- Every data view has one `Freshness` row (airport, day, "Updated 09:30", refresh interval) and,
  for demo data, the banner directly above it.
- A missing value is an en dash with a spoken explanation ("Gate not assigned yet"), never blank.

### 12.1 Round 15: small print, tags and repetition (spec 1.2, BU-6)

Measured by `scripts/qa/round15-budgets.mjs` (the e2e budgets import it, so the two cannot disagree).

- **Small print.** At most **one** run of 12 px text and **two** runs of 14 px secondary-colour
  (`ink-2`, `ink-3`) non-link text per screen (844 px phone, 900 px desktop). Tags, the alert strip,
  the concept banner, the phone bar's labels and the footer's `[data-legal]` paragraph do not count.
  So a row's facts (location, kind, hours, notes in a table) read in 14 px **ink**; only one lead or
  one note per screen is secondary. A data line (`Freshness`: "KUL · 14 Dec · Updated 20:52") is one
  inline run, not three blocks. Field hints are 14 px.
- **Tags.** At most one provenance or Demo tag per card or row, and at most **three** on a first
  screen. A list whose rows share one provenance says it once ("[Official] unless marked otherwise");
  a row whose details open on a tap (Transport's options) carries its tag inside, where its details
  are (P5); a folded journey step keeps only a Demo label. Tiles carry no tag.
- **Sources** move into one closed "Sources and dates" per page (no per-card "N sources" toggle);
  the label definitions and the gaps live on About this prototype.
- **"Not published"** appears only in a row that also says who to ask or where to look (a link or
  "check"/"ask"), at most three times a page.
- **No repeats.** Within `<main>` on a first screen no two controls lead to the same path (a fragment
  does not make a path distinct): one operator link per address on Lounges, the hub's Flights tile
  and the phone bar's Flights are the same destination on airport pages. The departures preview is at
  most once a page; a notice at most once.
- **Headed blocks.** At most six visible `h2` on a section page; anything more opens on a tap.

## 13. Responsive rules

Mobile first. Breakpoints: `xs` 400 px, `sm` 640 px, `md` 768 px, `lg` 1024 px, `xl` 1280 px,
`2xl` 1536 px. Designs are checked at 360, 390, 768, 1024, 1280, 1440 and 1600 px.

- No horizontal page scroll at 360 px. Nothing is truncated between 360 and 1600 px: labels wrap,
  placeholders have a short form, chips grow to two lines before they clip.
- Touch targets are at least 44 by 44 px on phones and on any coarse pointer (the `touch:` variant
  grows compact desktop controls); 24 by 24 px is the absolute floor.
- Body text is never below 16 px on phones.
- Grids step 1, 2, 3 or 4 columns; cards keep a minimum comfortable measure rather than shrinking.
- Phone patterns: sheets rise from the bottom; breadcrumbs become a single back link; four-way
  mode selectors become a 2 by 2 grid; tables of flights become stacked rows.
- Dense components should respond to their container, not the viewport (`@container`), so they
  work in a sidebar, a sheet and at 125% text size alike.
- **Phone hero order (recorded in polish 3 of round 10).** Two orders are in use on purpose.
  Pages whose first job is orientation (coming-soon pages, the section hubs, the network pages)
  put the photograph band first and the words under it: the photograph says where you are. A
  live service page with a published answer (KLIA transport, parking and the other service frames,
  `src/components/facilities/service-frame.tsx`) puts the h1 first, then the band, with the
  answer card (for example "Published fares") rising over the band's lower edge. Measured at
  390 x 844: on `/en/kul/transport` the h1 starts at 188 px, the band is 140 px tall and the fares
  card ends at 727 px, inside the first screen. A band-first page puts its h1 at about 507 px
  (`/en/kua/transport`: band 240 px tall from 144 px), which would push the card's lower half
  below the first screen, and the answer is why a service page is opened.
  The h1 stays the first painted text on both, which also keeps the static-shell rule that the h1
  is never revealed late. New pages choose by the same test: orientation first, band first;
  answer first, h1 first.
- **Maps on a phone (round 11).** The network map stacks its panels with Borneo (26 of the 39
  airports) across the column and the peninsula at half of it, so Borneo is the larger panel
  (310 x 204 against 155 x 191 px at 390); small marks grow and every code that fits is drawn
  (section 17.3). A floor plan's card is the height of the screen between the sticky header and the
  phone bar, with the list and filters in a bottom sheet over it (section 18.6).
- **Corporate navigation (round 11, replaced in round 15).** The ten-pill row is gone: every
  corporate page carries the corporate local nav ("Malaysia Airports" and Sections), as airport pages
  do (section 24.3).
- **Round 15: the header.** The full desktop bar (logo, four menus, airport button, Search, My
  journey) shows from **60rem** in English and **70rem** in Malay (measured label widths; at 200 %
  zoom on a 1440 px screen the Menu-button layout applies). Below it, and on every phone: logo and
  airport button in a 56 px header, with the five-item bottom bar. BM / EN live in the concept banner
  (phones show only the other language).
- **Round 15: sticky chrome.** On airport and corporate pages the header scrolls away and the local
  nav sticks (48 px phone, 52 px desktop); scrolling up brings the header back above it
  (`data-scroll-chrome`, transform only, no transition under reduced motion). Elsewhere the header
  stays at top 0. No "On this page" bar is sticky. Scroll padding follows `data-page-type`.
- **Round 15: the first screen is a complete set.** The home's nine tiles fit above the bar at
  390 × 844 with the demonstration strip shown (88 px tiles, 3 × 3, about 97 px to spare); a hub's
  sections and Meeting row fit its first screen in both languages. Where a level's set is shorter than
  the screen (Help, the company overview, a short help topic, the concierge, the Flights picker), the
  next block starts on the next screen (a `min-height` of the window less the chrome), so the first
  screen is the set and nothing that repeats it.
- **Round 15: tiles.** 3 columns on phones (88 px; 106 px with room for three lines on Help, an
  accepted mockup deviation), one row on desktop for the home and hub grids (`desktop="row"`), three
  columns for Help and the company overview. Malay tile words carry soft hyphens ("Pener­bangan").
- **Round 15: phones never rely on the footer.** Every footer link is also in the phone Menu (Search
  through the bar's Search › "Open the search page"); the footer's columns are closed `<details>` on
  phones.

## 14. Interaction states

| State | Treatment |
|---|---|
| Hover | A fill tint, a firmer hairline or a 2 px lift with a deeper shadow (lifts only with `motion-ok:`); underlines thicken. Never the only way to discover an action. |
| Focus | 2 px orchid outline with 2 px offset (3 px in high contrast and forced colours) on every interactive element, via `:focus-visible`. Never removed. Composite controls ring the visible part (`focus-ring`). |
| Pressed / selected | Ink pill with page-coloured text (tabs, segments, filter chips) plus a tick or `aria-pressed`, `aria-checked` or `aria-current`. Never tint alone. |
| Disabled | Neutral fill, tertiary ink, `not-allowed` cursor. Prefer explaining why over disabling. |
| Loading | Spinner inside the control, `aria-busy`, the control stays focusable; skeletons for regions. |
| Error | Critical border, an icon and a sentence saying what to do, linked to the field. |
| Empty | `EmptyState`: what happened, a way forward, and the official pointer. |

## 15. Accessibility standard

WCAG 2.2 level AA is the floor. How the system meets it:

| Criterion | How |
|---|---|
| 1.3.1 Info and relationships | Semantic landmarks, one `h1`, ordered headings, real tables with captions, `dl` for label and value rows, `ol` for timelines |
| 1.4.1 Use of colour | Status, provenance, severity, selection and errors all carry an icon, a shape and words |
| 1.4.3 Contrast (minimum) | All text pairs at least 4.84:1 in every theme and scope, including text over glass and scrims composited on white and black photographs (section 2.4). Round 10 measured text over the real photographs at 0 runs under 4.5:1 (lowest 5.23:1 settled, 5.29:1 at the first frame and halfway through every animation). Round 11: 0 under 4.5:1 on 2,046 settled runs and on 6,864 run-frames over the moving heroes (lowest 5.87:1), after one fix (a photo credit hidden under a card); every name on the network maps at 19.36:1, closing round ten's breach of our own rule (codes at 45 %) |
| 1.4.4 Resize text | Text-size setting (100, 112.5, 125%) and browser zoom to 200% without loss; sizes in `rem` |
| 1.4.10 Reflow | No horizontal page scroll at 320 CSS px; boards reflow to stacked rows |
| 1.4.11 Non-text contrast | Form-field boundaries, focus rings and status borders at least 3.08:1. Buttons are identified by their label and fill, not a boundary. |
| 1.4.12 Text spacing | No fixed heights on text containers; chips and buttons grow |
| 1.4.13 Content on hover or focus | Tooltips are dismissible, hoverable and persistent (Radix) |
| 2.1.1 Keyboard, 2.1.2 No trap | Native controls first; Radix primitives for dialogs, popovers, tabs and accordions; scroll regions are focusable |
| 2.3.3, 2.2.2 Motion | System and in-app reduced motion zero every duration token and remove the reveal, draw and settle animations (final state at once); the two script-assisted pieces (the transport sort glide and the board's arrival mark) do nothing under either setting; `motion-ok:` guards every transform; text never fades. Endless motion: the live ring, the thinking dots and the coming-soon dot (small, stopped by reduced motion) and, since round 11, the key pages' moving heroes, which carry a Pause button, pause out of view and never move under reduced motion (section 7.8). Measured: complete in every state on 220 loads (section 7.7) |
| 2.4.1 Bypass blocks | Skip link as the first focusable element |
| 2.4.7 Focus visible, 2.4.11 Focus not obscured, 2.4.13 Focus appearance | Dedicated focus colour (light orchid over media), 2 to 3 px ring, scroll padding under the sticky header |
| 2.5.7 Dragging movements | The floor plan pans by drag and pinch, and also without dragging: zoom buttons at every width, pan buttons from 640 px, the keyboard, a tapped dot (it zooms in) and the list, where choosing a place brings the plan to it (section 18) |
| 2.5.8 Target size | 44 px primary targets on touch; 24 px floor. The directory map's pointer links are clipped to their markers' Voronoi cells, so none overlap; they are conveniences beside the list, the equivalent control (section 17.3) |
| 3.1.1, 3.1.2 Language | `<html lang>` from the route; Malay phrases inside English pages are marked `lang="ms"` |
| 3.3.1, 3.3.2 Errors and labels | Every input labelled; errors in text, linked to the field |
| 4.1.2 Name, role, value | Icon buttons require a label; toggles expose pressed and checked state |
| 4.1.3 Status messages | Polite live regions for freshness, result counts and loading; never more than one announcement per update |

Also supported: Windows forced-colours mode, `prefers-reduced-transparency`, a stylesheet-only
dark theme for visitors without JavaScript, and print styles for guidance pages.

## 16. Coming-soon pages and national pickers (round 10, rewritten in round 15)

Round 10 gave every airport section without content a coming-soon page and every section a network
page; round 11 refined both (history: `docs/qa/fixes/round10-pages.md`, `round11.md`). Round 15
(spec 2.5, 3.11, 3.12) keeps every URL and changes what the navigation shows.

### 16.1 Show only what exists, and never move the doors

- **Offered sections.** `offeredSections(slug)` (`src/components/shell/sections.server.ts`) decides,
  per airport, which sections hold facts about it: KLIA 8, Penang 6 (no Shops and food, no Transit),
  Kota Kinabalu 6 (no Terminal map, no Shops and food; Transit from its three immigration notes),
  Kuching 2 (Flights, Transit), Langkawi and Subang 1, Pangkor and the other directory-only airports
  0. Transit counts an inter-terminal option or a transit or immigration note (D-17).
- **Inside an airport** (the hub's grid, the Sections panel) only offered sections appear, in the one
  display order (`SECTION_DISPLAY_ORDER`: Flights · Terminal map, Facilities, Shops and food, Lounges,
  Transit · Transport, Parking). The missing ones are named **once**, as one plain line on the hub:
  "Not in this prototype yet: terminal map, shops and food. What we have so far ›" (to the airport's
  gaps on About this prototype).
- **Network surfaces** (the header menus, the phone Menu, the home grid, the footer) never drop an
  item: a section the chosen airport lacks keeps its network link, so the panels never change shape.
- **Coming-soon pages** still answer at their real URLs (`/en/pen/shop-dine`) for direct and legacy
  traffic: `noindex, follow`, out of the sitemap, and linked from no menu, tile, Sections panel or
  footer (LN-T6). They carry the local nav like every airport page and nothing more than a short
  answer; no photo band, no promises band, no coming-soon map (spec 3.11).

### 16.2 Anatomy of a coming-soon page (round 15)

1. Local nav (the section is not in its Sections panel).
2. h1 ("Shops and food at Penang") and one line: "Not in this prototype yet."
3. "Ready at:" the airports where the section is built (KLIA), as links.
4. "Where to check today": the airport's own page on the official website where the source registry
   has one (else the group site), the group line, and "Ask the concierge".

The rules of round 10 stand: no facts about the airport the content layer does not hold, its own
title and description, `noindex`, the static-shell rules.

### 16.3 National pickers

`SectionPicker` (`src/components/coming-soon/section-picker.tsx`) serves `/flights`, `/map`,
`/facilities`, `/transport`, `/parking`, `/shop-dine`, `/lounges` and the new `/transit`:

- h1 equal to the section's label, one line "Choose an airport.", the airports that offer the section
  as **equal tiles with one value line** (a count of what the site lists: "7 levels", "4 car parks",
  "214 shops and restaurants"; untagged, it is not a claim about the world), then one plain sentence,
  "Not yet at the other N airports." No video, no photograph, no coming-soon map, no list of
  coming-soon links.
- `/flights`: the compact flight field first ("Find a flight": the field alone, no examples, no
  direction switch; its results carry one Demo label), the six main boards as tiles, and the other
  boards as two-column rows on the next screen; "No board yet at N airports."
- A section offered at one airport only (Shops and food today) skips its picker in navigation; the
  picker still answers, `noindex`, with its one tile.
- Choosing a tile remembers the airport and goes to that section (D-7).

### 16.4 Measured results

Round 15's measurements (heights, first-screen choices, small print) are in `docs/qa/fixes/round15.md`;
the round-10 and round-11 figures (702 airport and section URLs answering 200, axe, Lighthouse on
Kuching parking) are in `docs/qa/verification.md`, rounds ten and eleven. Every URL that answered at
HEAD `93494fd` still answers (CM-T3).

## 17. The network map (round 10; sizes, codes and phones revised in round 11)

Client request 1 asked for a smoother map of Malaysia. The map on the airports directory, the
home's network band, the network pages and the Open Graph card now draws Natural Earth coastlines.
Build log: `docs/qa/fixes/round10-brand-map.md`, section 3.

### 17.1 Data and generation

- **Data.** Natural Earth 1:10m Admin 0 countries, from the `world-atlas` 2.0.2 package
  (`countries-10m.json`), and Natural Earth 1:10m minor islands from natural-earth-vector v5.1.2
  (Pangkor, Redang, the Perhentians and the other islands the countries layer leaves out),
  downloaded once into `node_modules/.cache/network-map/`. Both are public domain; the credits page
  says so in "Map data" with a link to the terms, and the map's caption begins "Coastlines: Natural
  Earth, public domain."
- **Script.** `node scripts/art/build-network-map.mjs`. Development dependencies only, pinned
  exactly (all ISC): `d3-geo` 3.1.1, `topojson-client` 3.1.0, `topojson-simplify` 3.0.3 and
  `world-atlas` 2.0.2. No map library ships to the browser.
- **Steps.**
  1. Project: plate carrée at 46 drawing units per degree, the scale the markers already used.
     Both panels span latitude 0.6° to 7.5°, so they share one scale and one height: Peninsular
     Malaysia 99.2° to 104.8° E, Borneo 109.2° to 119.7° E.
  2. Simplify: Visvalingam on the shared topology (threshold 0.3 units²), so land borders stay
     seamless; arcs used only by the neighbouring countries are simplified 15 times harder.
     Islands under 0.35 units² are dropped (neighbours' under 10), unless an airport stands on one.
  3. Clip each panel with a 6-unit margin and write relative path data at 0.1 units to
     `src/components/airport/network-map-coast.svg` (16.7 KB, 6.4 KB gzip): one group per panel
     with two paths each, `#peninsular-malaysia`, `#peninsular-neighbours`, `#borneo-malaysia` and
     `#borneo-neighbours`.
- **Tests** (`network-map.test.ts`): the file has the panels and scale the markers use; Langkawi,
  Penang, Pangkor, Redang, Tioman and Labuan stand on their islands; every marker is on Malaysian
  land or touches it (registry positions are rounded); the path data stays under 20,000 bytes.

Rerun the script only when the panels, the scale or the thresholds change, and keep `SCALE` and
`PANELS` in step with `network-map.tsx` (the test checks them).

### 17.2 Rendering

- **The coastlines stay out of the HTML and the JavaScript.** `NetworkMapBackdrop` (server only)
  draws `<use href="/_next/static/media/network-map-coast.<hash>.svg#borneo-malaysia">`, the same
  pattern as the icon sprite. The browser fetches the file once and caches it; the service worker
  keeps it for offline use with the page. Fill and stroke are set on the `<use>`, so the page's own
  tokens style the land in both themes and in high contrast.
- **The look.**
  - Sea: a midnight radial gradient with a 2° graticule at 9 %.
  - Neighbouring land: primary ink at 9 % with a 22 % coast.
  - Malaysia: a primary-ink-on-midnight gradient, a soft offset shadow and a fine 0.8 px coast that
    does not scale with the drawing.
- **Hub lines.** Four `path.network-route` lines from KUL to Penang, Langkawi, Kuching and Kota
  Kinabalu: quadratic arcs bowed to the left of travel (`ROUTE_BOW`: Penang 0.42, Langkawi 0.46,
  Kota Kinabalu 0.38, Kuching 0.40), each `pathLength="1"`, gold at 60 % (14 % when a filter
  excludes either end), about 1.25 screen pixels wide at any size (`--nm-px * 1.25`). The two lines to Borneo are cut at the
  panel edges (`data-leg="out"`, then `"in"`). Each line keeps at least 10 drawing units from every
  marker that is not one of its ends. They are a picture of the hub, not flight routes; the caption
  says so.

### 17.3 Markers, labels and codes

| Kind | Mark | Radius (drawing units) |
|---|---|---|
| Hub (KUL) | A gold disc inside two gold rings | 5.4 |
| International | A gold disc inside a tinted halo ring | 4.4 |
| Domestic | A ring in ink on midnight | 3.3 |
| STOLport | A small diamond in secondary ink, drawn as a path | 2.8 |

- Every marker stands in a midnight knockout about 2 drawing units wide, so a hub line that passes
  near it stops short of it instead of running through it.
- **Labels** (the gateways' codes, always shown) and **codes** (every other airport) are mono,
  semibold, with a midnight halo. Both are set at 13 px, a size of the type scale, and scaled about
  their anchor (`scale: calc(var(--nm-k) * 12/13)` for labels, `* 10/13` for codes), so the page
  keeps to its eight type sizes. Each panel is a size container with width bands at 128, 160, 200,
  250, 312, 390, 488, 610, 762 and 952 px that set `--nm-px` and `--nm-k`: on screen a label is
  12 px and a code 10 px at a band's lower edge, about 1.25 times that at its upper edge.
- **Which codes show** (round 11). `placeCodes()` finds room for each code beside its marker
  without touching another marker (grown), label or the panel's edge, at every width band the panel
  is drawn at, from the smallest up (a code keeps the place it found where room is tightest). Each
  code lists its bands (`data-b`); the band's container query draws it. On every map (directory,
  network pages, home) all 39 airports are named from 1280 px, 38 at 1024 px and 33 or 34 on a
  390 px phone. A code is either shown or not; it never fades in.
- **Phones** (round 11). The panels are stacked: Borneo (26 of the 39 airports) across the column,
  the peninsula at half of it with its title beside it, so Borneo is the wider and the taller
  panel and both are at about one scale. Domestic and STOLport marks grow on small panels
  (`--nm-grow`, 0.85 drawing units per pixel at the band's edge, never below their drawn size), and
  their codes move out with them. The frame (`.network-frame`) is the size container.
- **Lit marker** (`--nm-lit: 1`, set when its chip on a network page or its pointer target on the
  directory is hovered or focused): the shape grows to 1.8 times (gateways 1.3), a gold ring
  appears and the code shows.
- **Pointer targets** on the directory (`linkMarkers`, round 11): each link is clipped to its
  marker's Voronoi cell (`targetCell`) and takes the pointer only in a 24 px disc on the marker, so
  no two links overlap at any width and a link in a cluster takes all the room its neighbours leave
  (the 0.75 rem floor overlapped five pairs in the Kelabit highlands at 390 px). They are pointer
  conveniences only (`tabIndex=-1`, hidden from assistive technology): the directory's list is the
  control (WCAG 2.5.8's equivalent-control exception). Every marker's `<title>` is carried by an
  invisible disc half the way to its nearest neighbour (`.network-hit`); the marks themselves take
  no pointer.
- **Dimming** (round 11). `highlight` draws a set of airports at full strength. `dim="filter"` (the
  directory's filters) draws the rest at `dimOpacity` (0.22) and hides their codes until lit;
  `dim="soon"` (the network pages) draws the rest as a dashed outline of their mark in the
  secondary ink, their codes at full strength, keyed "Coming soon (dashed outline)". Text never
  fades.

### 17.4 Motion sequence

The map is a `reveal-scope` (section 7.3): when 3 rem of it is in view, it builds once.

| Step | Start | What happens |
|---|---|---|
| Hub and international airports | 0 ms (hub), 90 ms (international), all at once | Each mark pops from 20 % with the overshoot curve (`marker-pop`, 560 ms) |
| Domestic airports | 260 ms, then 12 ms apart from west to east | The same pop |
| STOLports | 360 ms, then 12 ms apart | The same pop |
| Codes | 80 ms after their marker | Wiped in from the marker's side with `clip-path` (420 ms), never faded |
| Hub lines | 420 ms, 160 ms apart | Each draws from KUL (`stroke-dashoffset`, 1.1 s). A line to Borneo draws its out-leg (60 % of the time), then its in-leg in the Borneo panel 60 ms later (70 %) |

Without scroll-driven animations (Firefox today), under either reduced-motion setting and in
print, the map shows its final state at once. Shapes carry no SVG `transform` attribute (the
STOLport diamond is a path), so `transform-origin: center` cannot move them.

### 17.5 Accessibility, states and open items

- Each panel is an `<svg role="img">` with alternative text (`airportsPage.map.altMap`), and each
  marker has a `<title>` with the airport's name and kind. The legend includes "Line from the KUL
  hub". The caption names Natural Earth and says that positions are rounded, that the lines are not
  flight routes and that the map is not for navigation. The map is never the only way to reach an
  airport: the list beside it is.
- **Measured:** axe 0 on the directory, the home and the network pages (verification round ten,
  R10-4). The map's own code grew by 0.6 KB gzip and every route stayed within +1.4 KB of round
  nine's first-load JavaScript (R10-8); the coastlines add one cached request of 6.4 KB gzip.
  Keeping them out of the HTML made the directory 13.5 KB gzip lighter than inlining them did
  (`round10-brand-map.md`, section 4).
- **Round 11** (`docs/qa/fixes/round11.md`, "Map and network pages"): the network pages' and the
  home's maps are the directory's size (panels 362 and 678 px at 1440, were 228 and 431, and 208
  and 392 on the home), every code on them is at full ink (19.4:1; was 45 % for the not-ready
  gateways), Borneo is the larger panel on a phone (310 x 204 against 155 x 191 at 390), and no two
  pointer targets overlap.
- **Measured in round 11** (verification R11-11, six pages at 1440, 1280, 1024, 390 and 360 px):
  panels 362 x 446 and 678 x 446 px from 1280 (291 x 359 and 547 x 359 at 1024) on the network
  pages and the home; 39, 39, 38, 33 and 33 names drawn at those widths (the directory 34 at 390);
  0 faded names, the faintest 19.36:1; dashed outlines on exactly the not-ready airports (36 on
  `/en/parking`, 18 on `/en/flights`); Borneo 310 x 204 against the peninsula's 155 x 191 at 390;
  no two directory pointer targets overlap; "Semenanjung" whole at 360 px and 125 % text. The two
  round-ten open items are closed: the hub-line test passed 40 of 40 repeats with four workers, and
  the directory, which now hydrates its static HTML instead of rebuilding it (only a leaf that
  draws nothing reads `?then=`), measures TBT 108 ms (round ten built on the same machine 465 ms)
  and CLS 0.0045 at most. `/[lang]/airports` first-load JavaScript 181.6 KB (+0.8 KB for the
  per-band codes and the pointer cells).
- **Open, judgement** (round 11; critique 11-1 scores the map 9.0 of 10): on a phone the Kelabit
  highlands stay a cluster (eight STOLports within about 30 px), named on hover and in the list; the
  peninsula at half the column carries 13 names in 155 px; a STOLport's diamond is 5 to 6 px on a
  phone, under the 9 px round ten's critique asked for, because larger marks would cover each other
  in that cluster.

## 18. Floor plans (round 11)

The client's added request in round eleven: "a detailed map of the floorplan showing all the shops,
amenities, info etc." Decision: detailed schematic floor plans, drawn by this prototype, per terminal
level (KLIA Terminal 1 and Terminal 2 first, then the other airports with published layouts),
placing every published shop, restaurant, amenity and information point from Malaysia Airports' own
pages, each with its source; positions as precise as the sources allow, and labelled approximate
where only the area is published. Code: `src/components/map/` (`MapExplorer`, `MapCanvas`,
`PlaceList`, `PlaceDetails`, `MapLegend`, the pure rules in `map-logic.ts`); data in
`src/content/floorplans/` and the airport files (`kul.ts`, `pen.ts`); the data model and loading in
`docs/engineering/architecture.md`, section 2.7; build logs in `docs/qa/fixes/round11.md`, "Floor
plans: data", "Floor plans: interface" and "Polish 0".

### 18.1 What a plan holds, and what it does not claim

| Plan | Levels | Published places drawn | Published, listed without a position |
|---|---|---|---|
| KLIA Terminal 1 | Level 5, Level 4, Satellite mezzanine, Gates, Level 3, Level 2, Level 1 | 160 (shops 59, food 51, money changers 11, SIM 5, car rental 5 and 29 facilities and counters) | 13 |
| KLIA Terminal 2 (klia2) | Levels 3A, 3, 2, 1A and 1 | 133 (shops 55, food 43, money changers 7 and 28 facilities and counters) | 21 |
| Penang | Level 2, the departure areas, Level 1 | 10 | 20 |

Langkawi (5 drawn, 22 listed), Kota Kinabalu (20 and 3) and Kuching (7 and 15) are built and
validated but not switched on: switching one on opens that airport's map section and changes its
section pages, and Kota Kinabalu first needs another card photograph (section 8.1). Opening hours
as published are on 146 Terminal 1 places and 119 klia2 places.

- **Sources.** Every published place comes from Malaysia Airports' own pages, read on 5 December
  2026: the Shop, Dine & Services listings (name, category, area, level, lot numbers and hours, the
  same listing every visitor's browser loads), the Facilities pages, and the Lost & Found, Public
  transport and Rental services pages. Malaysia Airports publishes **no terminal floor-plan
  drawing**, so every drawing is ours.
- **Not drawn because not published:** toilets, lifts, escalators, travelators, Wi-Fi, gate
  positions, check-in rows other than Malaysia Airlines', the KLIA Ekspres stations and the shops of
  gateway@klia2. A plan shows only what its data has. Illustrative points keep their dashed ring and
  "illustrative" words: 17 on Terminal 1, kept from round ten's map (entrances, lifts, toilets, a
  prayer room, an ATM, checkpoints, an information counter), and klia2's security and arrival
  immigration. Terminal 1's other 21 places (gates, check-in rows, lounges, train and bus stops) are
  sourced records from round ten, drawn as before.
- **Honesty on screen.** The chip above every plan reads "Schematic floor plan, not to scale" /
  "Pelan lantai skematik, bukan mengikut skala". "About this map" carries "How this plan is drawn",
  the plan's basis line ("Schematic, not to scale, drawn by this prototype from the levels, areas and
  lot numbers Malaysia Airports publishes for its shops, restaurants and facilities. Malaysia
  Airports publishes no terminal floor-plan drawing, so positions are approximate within each
  published area."), and "Published, without a position on the plan" lists the places too vague to
  draw with their location as published. Old schematic maps keep their old words.

### 18.2 Precision labels

Every published place says how far its drawn position follows the source (`MAP_PRECISION_LABELS`),
in its details card and its list entry:

| Precision | When | English | Malay |
|---|---|---|---|
| `zone` | The source names only the area (a level, pier or hall) | "Approximate position within {area}" | "Kedudukan anggaran dalam {area}" |
| `landmark` | The source names a landmark ("behind Din by Din Tai Fung") | "Approximate position, near {landmark} as published" | "Kedudukan anggaran, berhampiran {landmark} seperti yang diterbitkan" |
| `exact` | A published map draws it | "Position as shown on the published map" | "Kedudukan seperti pada peta yang diterbitkan" |

No place is `exact` today (Terminal 1: 153 zone, 7 landmark; klia2: 129 and 4). A published place is
never drawn without a precision and its sources, and validation rejects one that lies outside its
published area.

### 18.3 The drawing

- **Areas** carry their kind in fill and line, never colour alone: public halls are white with walls
  and a soft footprint shadow; passenger-only areas (piers, the satellites) are tinted and hatched;
  an area holding a security, immigration or customs point is a control area, striped in gold with a
  dashed gold line; kerbs are roads with a centre line; transport areas and links are quieter, links
  dashed. `MapLegend floorPlan` keys them.
- **Walkways** are drawn only between areas. The walk graph's spokes to each place are for routing
  and are not drawn.
- **Layout of places** (`src/content/floorplans/layout.ts`): an evenly spaced grid centred in the
  published area, at least 48 drawing units from its walls, cells 2.4 times wider than tall for the
  names; five places or fewer stand in one row on the area's centre line; a place published "next to"
  another sits 36 to 54 units from it. The grid says "somewhere in this area", not "here".

### 18.4 Markers, icons, zoom and labels

**Markers** are discs in one ink per family with the category's icon in the surface colour (4.5:1 or
more in both themes); the category chips above the plan show each icon in its markers' ink, with a
count, and are the colour key.

| Family (filters, `MAP_FILTERS`) | Point kinds | Marker ink (`TONE_FILL`) |
|---|---|---|
| Gates | `gate` | `ink` (a square) |
| Shops | `shop` | `info-fg` (blue) |
| Food and drink | `dine` | `warning-fg` (orange) |
| Money and exchange (new) | `money-changer`, `atm` | `positive-fg` (green) |
| Clinics and pharmacy (new) | `clinic`, `pharmacy` | `critical-fg` (red) |
| Information | `information`, `lost-property`, `assistance` (the sensory walls among them) | `primary-ink` |
| Prayer rooms; toilets; accessible toilets; family and nursing | `prayer-room`; `toilet`; `accessible-toilet`; `nursing-room`, `play-area` | `flight-landed-fg` (teal) |
| Lounges and rest | `lounge`, `hotel`, `rest`, `shower` | `gold-ink` |
| Check-in; baggage; transport | `check-in`; `baggage-reclaim`, `baggage`, `porter`; `train`, `bus`, `taxi`, `parking`, `shuttle`, `car-rental` | `ink-2` (slate) |
| Other | Every other kind | `ink-3` |

- **Decluttering** (`declutterMarkers`): at each zoom, places that do not crowd one another are full
  markers (buttons with labels), chosen by priority (gates, transport, checkpoints, lounges and
  information first); the rest are small dots, hidden from assistive technology, until zoomed in. A
  tap on a dot zooms in on it.
- **One tab stop** for all markers (a roving `tabindex`): arrow keys move to the nearest marker in that
  direction, Enter selects.
- **Labels** (`placeLabels`): every place is named from the first zoom where its short name fits,
  without overlaps, inside the frame and off the route, the places people look for first winning the
  room; area names keep off markers and are dropped where the frame cuts them. An area's unnamed
  places are counted in one badge ("+22 places" / "+22 tempat"), at the top right of a rectangular
  area or the foot of a satellite, which zooms in on the area when tapped.
- **First view**: the level's places, their box plus 15 % (at least 420 x 200 drawing units, at most
  2.4 times the whole drawing's scale); on a tall phone frame a level of 12 places or more opens up to
  1.6 times larger. A level with fewer than six places is a labelled row: every place a full marker
  with its name, in the middle of the view.
- **Zoom** from 1 to 8 by buttons (plus, minus, reset), mouse drag, one-finger drag, two-finger pinch,
  Ctrl or Cmd with the wheel, double-click and the keyboard (arrows, plus, minus, zero). Steps animate
  over 280 ms where motion is allowed and are instant under reduced motion; quick presses build on
  the step in progress, so three presses are always three steps.

### 18.5 List, details card, search and deep links

- **The list** (`PlaceList`) shows the plan's level, or **All levels**, grouped by area; each entry has
  its type, published category, side (public or passenger area), published location and hours. A
  place hovered or focused in the list is drawn in full with its label; the place chosen on the plan
  is marked `aria-current` and scrolled into view. The list is the screen-reader path to every place.
- **The details card** (`PlaceDetails`) opens over the plan, at the right on a desktop and at the foot
  of the plan on a phone, so nothing on the page moves: category, level, area, side, published
  location, lot numbers, hours as published, the precision sentence (section 18.2), "From Malaysia
  Airports Holdings Berhad, read 5 December 2026", the source list, and "Route here" / "Start a route
  here" into the route planner.
- **Search on the plan** covers name, type, published category, location and lot numbers, with everyday
  words ("currency", "doctor", "coffee", "pengurup"). Site search lists one result per brand or
  facility per terminal, linked to its first place on the plan.
- **Deep links**: `?t=` (terminal), `?level=`, `?poi=`, `?category=` (the older `?cat=` is still read),
  `?from=&to=&sf=1` (a route, step-free) and `?gate=`.
- **Terminal and level choice**: a terminal switcher (Terminal 1 / Terminal 2, the full name for screen
  readers) and level tabs that scroll sideways on a phone, keeping the chosen one in view, and wrap
  from 640 px. Another terminal's plan loads when asked for, with "Loading the KLIA Terminal 2 plan"
  over the drawing and "Try again" if it fails.

### 18.6 Phones

The plan's card is the height of the screen between the sticky header and the phone bar
(`100svh - 8rem`), the drawing taking what its bars leave. The list and the filters are a bottom
sheet over the plan, opened from a handle under the drawing ("List of places · 50 places on Level
5"); it takes focus and gives it back ("Back to the plan", Escape). Under 640 px the four pan buttons
give way to dragging, a tap on a dot and the list; the zoom buttons stay.

### 18.7 Measured results and open items

Measured (verification R11-4, R11-7, R11-8 and R11-11): axe 0 on three plan pages in both languages
and themes; the floor-plan spec passes, keyboard zoom 20 of 20 with four workers after the fix; CLS
0.0032 at most; ten published places spot-checked against MAHB's listing, 10 of 10 match; every
published place has a source and a precision. Cost: the map route's first-load JavaScript rose 6.8 KB
to 206.7 KB gzip (pinch, roving focus, declutter and label rules, the list sheet, the terminal loader);
`/en/kul/map` carries Terminal 1 only, 86.4 KB gzip of HTML (round ten 57.7 KB), and its LCP, the
honesty chip, is 1.52 s simulated.

Open, judgement (critique 11-1 scores the plans 7.0 of 10, up from 6.0; R11-14 items 2 and 3):

- **The plan is still a panel, not the page.** At 1440 x 900 the drawing is 726 x 419 px beside a
  24 rem column of search and directions; on a 390 px phone it starts about 550 px down. The
  critique's direction: from `lg` the drawing across the content width at `min(72vh, 46rem)`, with
  the level tabs, honesty chip and zoom inside its top edge and search, filters and directions in a
  collapsible overlay; on a phone the drawing's top at or above 300 px and at least 60 % of the first
  screen.
- **Dense levels**: the satellites and piers name a quarter to a half of their 40 to 80 places at the
  first view and read as fields of identical icons; a label between two icons can be read as either's
  (leader lines or icon-and-name pills are the critique's fix); badges should sit inside their own
  area; the dotted corridors cross the halls.
- **Smaller**: Terminal 1's "Published location" is our paraphrase of MAHB's zone and location strings
  (klia2's are verbatim); the phone list sheet closes on Escape only from its header bar.

## 19. Leadership pages (round 11)

Client request 1 of round eleven: "Corporate pages look very incomplete, take from mahb corporate site
for details about the leadership team". Decision: the leadership facts (names, titles, published
biographies) and the official portraits come from Malaysia Airports' own corporate website, used as
the client's material in this private prototype with a source line and a retrieval date, like the
logo. Code: `src/content/leadership.ts`, `src/components/corporate/leader-card.tsx` and
`bio-toggle.tsx`, `src/app/[lang]/corporate/leadership/page.tsx`; log: `docs/qa/fixes/round11.md`,
"Corporate pages" and "Polish 0" item 8; portraits: `docs/design/photography.md`, "Leadership
portraits".

### 19.1 Page anatomy

`/[lang]/corporate/leadership`, static in both languages:

1. **Board of Directors** (11): a source note in a `page-subtle` panel ("Source: Malaysia Airports
   corporate website, Board of Directors page, retrieved 5 December 2026. The list may have changed
   since. The official page is the record.", with the official link), then the Chairman and the
   Managing Director as two lead cards side by side from `lg`, then the nine other directors in a
   grid of compact cards (two columns from `md`, three from `xl`).
2. **Board committees** (7): one card each, its name, then "Chair" and "Members" as a description
   list whose names link to the person's card. The page says these come from the directors' own
   biographies, because the corporate site publishes no separate list.
3. **Management team** (18): the same source note for the Management Team page, then the same grid,
   the Managing Director first with "Also on the Board", linking to his Board card.

Elsewhere: About shows the Chairman's and Managing Director's lead cards, one sentence on the
11-member Board and 18-member team and "Meet the Board and the management team"; the corporate home
has a "Who leads Malaysia Airports" band with two portrait links. The corporate navigation, the
footer, search and the sitemap link the page.

### 19.2 The portrait card

- **Portrait**: a 3:4 frame, 180 x 240 px on the lead cards and on every card from `sm` (above the name
  on compact cards, beside the text on lead cards); on a phone 96 x 128 px beside the name. The
  360 px square file is cropped `object-cover` at 50 % 30 %. The studio's white is blended into a
  light rounded frame (`mix-blend-multiply` in an isolated frame), a little greyer in the dark theme,
  so no white square glares on a dark card.
- **Words**: the name as published (a heading), the title as published (the Malay ours), the
  appointment date where the biography gives one, the person's committees, and "Read biography" with
  the person's name for screen readers. The lead cards also show the biography's first paragraph.
- **No portrait**: a monogram on `page-subtle` with the same accessible name, so a withdrawn
  photograph never leaves a hole.
- **Alt text**: "Portrait of {name}, {title}" / "Potret {nama}, {jawatan}"; `alt=""` only inside a
  link whose text already names the person (the corporate home's band).
- Each card is an anchor (`#board-…`, `#management-…`) with room under the sticky header.

### 19.3 The biography sheet

"Read biography" opens a modal `<dialog>` named by the person: at the right of the screen, 34 rem
wide and the full height, on a desktop; across a phone. It holds the person's name and title, the
biography summarised in two to four paragraphs at body size, then "Summarised from the biography on
the corporate website. Photograph: Malaysia Airports Holdings Berhad", the Official tag, the
retrieval date and the source. Focus moves to "Close biography" ("Tutup biodata"); Escape, Close or a
click outside closes it and returns focus to the button. The text is server-rendered inside the
closed sheet, so it is in the HTML; nothing on the page moves and nothing animates. Without
JavaScript the sheets stay closed (the lead cards' first paragraph is in the page).

### 19.4 Rules

- **Exactly as published.** Names keep the published spelling and honorifics (written with ’; names
  the site prints in capitals as the person's own biography writes them). Titles stay as published
  even where the biography words them differently (Adam Nicholas Wilson, Hani Ezra Hussin); no
  appointment date is shown then.
- **Always dated.** Every group carries its source line and retrieval date, and the page never implies
  the list is current: the official pages are the record.
- **Client material.** The portraits are Malaysia Airports' photographs, credited in each biography and
  on `/credits`, kept outside the Commons library and never used as heroes or cards elsewhere.
- **Malay**: MAHB's Malay pages carry English titles and biographies, so every Malay title and summary
  is ours and waits for the native-speaking editor.

### 19.5 Measured results and open items

Measured (verification R11-11, MAHB's pages fetched again on 5 December 2026 with a generic
User-Agent): 11 directors and 18 managers, **29 of 29 names and titles** as published; 28 of 29 cards
show the image their page publishes (the Managing Director's management card reuses his Board
portrait; the Management Team page publishes another photograph of him); 29 portraits with alt text;
29 biography sheets closed in the HTML; the keyboard test (Enter opens the named sheet, focus on
Close, Escape returns it) and axe with a sheet open pass in both projects; first-load JavaScript
169.9 KB gzip, under the 170 KB content-page line; CLS 0, once 0.0036 in Malay on a desktop.

Open, judgement (critique 11-1, corporate 8.5 of 10, issue 6): the page opens on text; at 1440 x 900
the first portrait starts below the first screen. The critique's direction: a shorter header, the
Chairman's and Managing Director's cards in the first screen, and a four-column grid of portrait-led
cards with the source lines as smaller notes under each heading. The portrait frame's two colours are
written as raw hex values in `leader-card.tsx`, an exception to section 2's rule that should become
tokens.

## 20. Critical alert strip (round 14, spec 3)

Owner request 2: "Put an alert strip at the top so that anything critical is informed".

- **What reaches it.** Only `critical` notices: a change to what a traveller must do now or within 24
  hours to reach, use or leave an airport safely (closure, suspended departures, a security or health
  instruction, the only access link cut, a check-in systems failure). Severity is set when the notice
  is written; a planned critical notice shows from the deploy with its period in fixed words ("From
  Sat 13 Dec, 06:00 (Malaysia time)"). `stripAlerts(notices, buildTime)` in `src/content/notices.ts`.
- **Where.** Root layout: skip link, then `AlertStrip`, then the concept banner and the sticky header.
  Server-rendered, so its height is in the first paint (no layout shift); not sticky; printed. The
  global 404 shows it in both languages.
- **Look.** `critical-bg` band with a 1 px `critical-border` foot, 44 px for one line; the octagon
  (20 px, `critical-fg`), "Alert" 14/600 in `critical-fg`, the scope for an airport or terminal
  notice, the text 14/400 in `ink` (never clamped; at most 110 characters, so one line on desktop),
  the period, the Demo tag for a demonstration, "Details ›" (`link-action` in `critical-fg`, named
  "Details: {title}") to `/notices#{id}` by a plain anchor (so `:target` rings the arrival), "+n more"
  when there are several. High contrast: a 2 px border and the label underlined; forced colours: a
  CanvasText border.
- **Behaviour.** One alert, no rotation; not dismissible (D-2); a labelled region ("Critical
  alerts"), no heading, no live region. A notice that ends while the page is open swaps to "Ended
  {time}. See notices." in the same grid cell (`AlertTimeState`), so the strip keeps its height.
- **The demonstration.** `DEMO_ALERTS` ("Example only: a critical disruption would be announced
  here.", Demo tag) is outside the notice list, the counts, search and the concierge; the notices page
  shows it as its own example panel. Round 15 (D-1): by default (`MA_DEMO_ALERT=home`) the
demonstration shows on the home and the notices page only, one 44 px line on phones that says what
the strip is for ("Critical alerts show here." / "Amaran kritikal di sini."); `on` restores the
every-page demonstration and `off` removes it. A real critical alert shows on every page in every
setting.
- The design-system page shows the active and ended strips from one fixture, the same height.

## 21. Equal boxes: proportion (round 14, spec 4)

Owner request 3: "every single box is in proportion".

- **The rule.** In every listed grid or card list every box has the same width and height as every
  other box of that grid, at every width and in both languages. Larger text, zoom or WCAG 1.4.12
  spacing may make boxes taller, but they grow together.
- **Technique** (`globals.css`): `grid-uniform` (`grid-auto-rows: 1fr`); `card-uniform` (a flex
  column, the footer `mt-auto`); `slot-N` reserves N lines of its own type (`min-height: calc(N *
  1lh)`, any whole number, by breakpoint where measured copy needs it) and never hides text;
  `clamp-1/2/3` reserves and clamps, and is only for listing data names with a full-text target
  (`data-clamp="listing"`). Optional fields keep their slot with the "not published" wording. Media
  use fixed ratios (photographs and logo plates 3:2, portraits 4:5). A card shows at most three key
  facts; the rest open on a tap in its row (round 15: rows that open replace the cards and the
  "All details" disclosure) or live on a detail page.
- **Never clamped:** authored copy (titles, bodies, notes) and essential values (times, dates,
  hours, gates, belts, prices, phone numbers, e-mail and web addresses, figures, codes). Addresses
  wrap at their seams (`AddressText`: after the `@` or `/` first, then after a dot), never inside a
  word.
- **Where.** Car parks, transfers, transit grids, facilities and place lists, help topics and
  contacts, at a glance, leadership, guides, news, corporate facts, the map's unplaced places,
  My journey, lounges and the store directory carry `data-proportion` and are checked by
  `e2e/round14-proportion.spec.ts` (P-T1 to P-T7). Facility cards on phones also reserve their footer
  rows per group, so the cards behind "Show N more" match the first one (integration). The
  transport options list (grid 20, a "should") keeps its own card for now: see the round-14 log.

## 22. The flights board (round 14, spec 5)

Owner request 3: "they put the airlines logo for ease of viewing immediately. Also, can design as a
seamless scroll downwards on all available flights".

- **One row per flight** (`flights/flight-row.tsx`), an `<li data-flight-row>` in an `<ol>` per hour;
  the row follows its own width (`@container/row`): from 58rem one 64 px line (time, plate, flight,
  place, gate or belt, status, save), below it three 92 px lines, below 17rem (200 % zoom) a five-line
  narrow variant (138 px). Every part is one line; only the place and the airline name may
  truncate. The "was 09:15" note holds a time, so it is shown whole or not at all (polish F1, P-T7:
  it is left out where it does not fit beside the status and the gate). The link's name reads the row in full ("MH 2626, Malaysia Airlines, to
  Kota Kinabalu (BKI), 09:15, …"); every visible cell is `aria-hidden`.
- **Airline plate** (`AirlineMark`): a white `logo-plate` of one size (7rem × 1.375rem stacked,
  7.5rem × 2.25rem wide) with the airline's mark in full colour (a static SVG from Wikimedia Commons,
  `fitLogo` so a disc and a long wordmark look equally heavy), or its short plate name in 12/600 where
  no usable mark exists (MH, OD, CX: D-5).
- **The whole day** in time order from the board's start, 30 rows at a time as the reader nears the
  end (only while the end is below the window; "Show 30 more" is always there), sticky hour dividers
  with the Demo label, "Show earlier flights today", "End of today's departures" and "Show tomorrow's
  departures" (the footer stays reachable), a quiet night that opens on tomorrow's flights, and a skip
  link past the list. Refreshes update rows in place; additions and removals wait behind a floating
  "{n} updates · Refresh list" pill, so nothing moves without input. `?dir`, `?t`, `?q`, `?s`, `?date`.
- Status is an 8 px dot in the tone plus the word (14/600); boarding and final call keep the live ring.
- The design-system page renders the board itself (`FlightBoard`) with a fixed instant's flights, and
  the plates at both sizes.

## 23. The shops directory (round 14, spec 6) and logos (spec 8)

Owner request 4: "Perhaps shops can be listed similar to how premium outlets are doing it?"

### 23.1 Tile

`commerce/outlet-tile.tsx` (round 14 polish F1): a 3:2 plate (`LogoPlate`) that carries the
identity (the mark, or the name as a wordmark; the name is not repeated under it), then three
reserved lines, none ever cut: the category (two lines, three in tiles under 10.5rem; at the top of
its reservation, so it hangs from the plate), the location ("T2 · After security", one line, two
where the longest location does not fit: tiles under 10rem, or under 12.75rem in Malay; at the
bottom of its reservation, so it sits on the status) ending in the link icon, and the status ("Open
until 23:00"). A tile's spare lines are one space between the category and the location, and the
location and status lines align across a row. The plate is the link, stretched over the tile:
a curated outlet opens its page (arrow), a listing place the floor plan with its details card (map
pin); its name is "{name}, {category}, {terminal}", a lot code after a comma. Hover lifts 2 px; a
one-ink mark crossfades to its colour version (pointer devices, motion allowed, light theme only).

### 23.2 Plate

Shop marks are **one ink** (`logo-ink`: a CSS alpha mask of the static SVG or PNG over the current
text colour, `CanvasText` in forced colours, kept in print); solid shapes flagged `mono: false`
(McDonald's, Burger King, 7-Eleven, illy, Krispy Kreme, Hard Rock Cafe) show in colour. A place with
no usable mark shows its name as a **wordmark** (polish F1): 600, `tracking-tight`, line height
1.12, `text-wrap: balance`, sized in container units of the plate (17 px on the narrowest 138 px
plate, 12.3 % of its width, at most 28 px) so it wraps the same way at every width; at most three
lines and never clipped. Only names that do not fit three lines at that size step down one size
(14 px; `wordmarkStep` in `src/lib/logos/wordmark.ts`, from Inter's advance widths, tested on every
directory name: four names). A listing lot code ("SAT-M-A16") is set small under the wordmark or
the mark. Lounge cards keep a small plate beside their heading (17/600, three lines). Airline plates
are always full colour on white (D-3): compact marks (up to 2.2:1) at 84 % of the plate's height,
wider ones tapering to the plate's usable width (`plate` mode of `fitLogo`); Emirates, Etihad and
Royal Brunei show their names on the small plate, where their marks are not legible.

### 23.3 Directory

A to Z by default, one `div` per letter with its `h3` (no landmark per letter). Round 15 (D-2): the
first view is the first 24 tiles and "Show all 214, A to Z"; tiles 25 and on are in the static HTML
inside one `hidden="until-found"` group (`data-reveal-group`) that the button, a letter link and
find-in-page reveal, and that a `@media (scripting: none)` rule shows without JavaScript. Category
sits beside Kind (chips from 64rem, a select on phones) and a new Area filter joins Filters. A sticky A to Z jump bar (letters without places are not focusable), kind
(All / Shops / Eat) and terminal (Both / T1 / T2, from the URL only) segments, categories largest
first, and the round-13 filters (zone, open now, halal, near my gate, price, level) in a rail on
desktop and a native `<dialog>` sheet on phones. Equal tiles: `grid-cols-[repeat(auto-fill,
minmax(min(10.5rem, calc(50% - 0.375rem)), 1fr))]` with `grid-uniform`.

### 23.4 Logos and credits

Only Wikimedia Commons files tagged PD-textlogo or PD-shape (public domain in the United States; may
be protected elsewhere; always trademarks of their owners: D-6), fetched and checked by
`scripts/logos/fetch.mjs`, sanitised, trimmed and optimised by `build.mjs` (SVGO 4.1.0), statically
imported from `src/assets/logos/**` (served from `/_next/static/media/` with an immutable cache) and
listed with their owner, file, tag and date on `/credits` ("Airline and shop logos"). The footer says
"Airline and shop logos are trademarks of their owners, shown only to identify them."

## 24. Navigation (round 15, spec 2)

Owner, after round 14 live: "i dont really know where to navigate … get at a glance of all the
sections first before making the next choice … It still has to be complete". One navigation system,
the same on every page, built from one data module; the style guide shows each part at
`/design-system#navigation` (specimens drawn from the same module).

### 24.1 The site tree

`src/lib/nav/site-tree.ts` names every destination once: its one label (English and Malay), its home
menu and column, its footer column, its route (network, per airport, and the shortcut to the one
airport that offers a section), and its availability (`offeredSections`, `hasMeetingPage`). The
header menus (`siteMenuModels`), the phone Menu (`phoneMenuModel`), the footer (`footerModel`), the
home grid (`homeGridModel`), a hub's grid and its Sections panel (`airportNav`) and the pickers all
read it, and `site-tree.completeness.test.ts` proves every renderable page is in it within 4 taps of
home on a phone and 3 clicks on desktop. Rules:

- **One label per destination, one destination per label** (P11); a section's h1 is its label
  ("Transport", not "Transport to and from KLIA"). Three fixed forms: "All {label}" for an index, "Find a
  flight" for the Flights picker in menus, and a hub's h1 is the place's full name.
- **One display order** everywhere sections are listed: Flights · Terminal map, Facilities, Shops and
  food, Lounges, Transit · Transport, Parking (`SECTION_DISPLAY_ORDER`).
- **Network rule:** network surfaces never drop an item; with an airport chosen, an offered item
  points into it and any other keeps its network link. Inside an airport only what it offers appears.

### 24.2 Header and menus

```
| [logo]  Flights  At the airport  Travel guides  Help        (o Choose airport v)  (Q)  [ ] |
```

- Desktop (from 60rem English, 70rem Malay): logo, four menu buttons, the airport button, Search,
  My journey. Below that: logo and airport button; the phone bar carries the rest.
- **Menus are disclosure buttons**, not ARIA menus: `<button aria-expanded aria-controls>` followed
  in the DOM by its panel, a `<nav>` named after it; every item is a plain link in the server HTML.
  Click, Enter or Space open; hover opens after 150 ms (never on touch) and a hover-opened panel stays
  while the pointer is on the button or panel; Escape, an outside click and Tab past the last item
  close it and return focus; moving to another button swaps panels at once.
- **Panels** span the width under the header (`--menu-panel-*` tokens), at most three columns and nine
  items a column, the first column in `type-display-sm` (Apple's "Explore" column): Flights (find,
  meeting someone, My journey; the six boards), At the airport (choose an airport: KLIA … Subang and
  All 39 airports; In the terminal; Getting here), Travel guides (all eleven, "All travel guides"),
  Help ("Get help" in large type; Help topics; "More from Malaysia Airports", the company overview and
  its eight pages). No cross-references between menus.
- **The airport button** has three states and one gold-edged pin: "Choose airport" opens the chooser
  (KLIA is one choice, "KLIA · Terminals 1 and 2"; choosing navigates, D-7); with an airport chosen,
  off airport pages, "KLIA · Sections" opens the Sections panel; on airport pages a quiet "Change"
  opens the chooser (the local nav carries the airport).
- The panel opens over the page with a dimmed backdrop: nothing below moves (CLS 0). Under either
  reduced-motion source the open and close have no transition.

### 24.3 Local navs

```
Phone   | KLIA                               Sections v |  48 px, sticky
Desktop | KLIA                    Sections v  ( Flights ) |  52 px, sticky
```

- Every airport page (hub, sections, flight detail, outlet, meeting, coming-soon) carries one
  `nav[data-local-nav]`: the place's name (to its hub), **Sections**, and from 48rem a Flights pill.
  No code chip, no tab strip, no band. A directory-only airport has its name and no Sections.
- Every corporate page, the overview included, carries the corporate local nav: "Malaysia Airports"
  and Sections (the company overview, its eight pages, Contact Malaysia Airports and the official
  site ↗).
- On these pages the header scrolls away and the local nav sticks to the top; scrolling up 100 px
  brings the header back above it (`data-scroll-chrome`: `top`, `hidden`, `revealed`; a transform,
  instant under reduced motion). Sticky chrome is then 48 + 59 px on a phone, 52 px on desktop.

### 24.4 The Sections panel

`SectionsSheet`: "{Airport} · Overview ›", the airport's offered sections as equal tiles in display
order (the same list as the hub's grid), "Meeting someone at {airport} ›" where that page exists
(KLIA, Penang, Kota Kinabalu), and "Change airport ›". At most 12 choices (KLIA 11). The current page
is `aria-current="page"` and its tile underlined. A modal sheet on phones (focus trapped, Escape
closes, focus returns to the button), a panel under the bar on desktop. No terminal switch inside:
the terminal is set on the board, the map and the directory.

### 24.5 Phone: bar and Menu

- The bottom bar is unchanged (Home, Flights, Search, Journey, Menu). Flights is the board of the
  airport whose pages you are on, else the chosen airport's, else the Flights picker.
- **Menu, level 1** (one screen at 390 × 664 and 390 × 844, both languages): close, the airport row,
  the four menu titles in 28 px with one 14 px preview line each, More from Malaysia Airports, About
  this site, the other language. **Level 2**: one 52 px header row ("‹ Menu", title, close) and 48 px
  single-column rows with an icon; at most 12 rows. "‹ Menu" returns focus to the row that opened it.
- Phones never rely on the footer: every footer link is also in the Menu (Search through the bar).

### 24.6 Footer: the complete directory

Six columns from the site tree (Flights, At the airport, Travel guides, Help, Malaysia Airports,
About this site) that name every page type and the index that lists the rest; the breadcrumb at its
top on desktop; the group line, e-mail, language and Back to top in 14 px ink; then the one
`[data-legal]` paragraph (the concept line and the trademark credit), the footer's only small print.
On phones each column is a closed `<details>` heading (the footer is at most 700 px folded); from
48rem the columns are open (at most 680 px). The design system is not in the footer (D-15).

### 24.7 Tiles and the first screen

- **Equal tiles** (`TileGrid` / `Tile`): an icon over a name, nothing else; 88 px on phones in three
  columns, 112 px on desktop in one row (the home's nine, a hub's sections) or three columns (Help,
  the company overview: 106 / 104 px with room for three lines). A grid's tiles are one size.
- **The home**: the flight field over the photograph, then the nine tiles (Flights, Terminal map,
  Facilities, Shops and food, Lounges, Transport, Parking, Travel guides, Help), all above the bar on
  a 390 × 844 phone; then the departures preview, then the six airports, then the footer.
- **A hub**: the title (a still photograph on desktop only), the offered sections and the Meeting
  row on the first screen, then the next departures, "Good to know" (at most three facts, each its
  own link with its tag), "About {airport}" closed and the one Sources disclosure.
- A level whose set is shorter than the screen keeps the screen for it: the block after it starts on
  the next screen (section 13).

### 24.8 Budgets that keep it calm (spec 1.2)

Page heights at 390 px per page type (home 3,300; a full hub 2,800; a picker 1,500; help 2,600 …);
first-screen choices per type (home 20 / 24, hub 19 / 23, picker 15 / 18, section page 18 / 24, list
pages 24 / 34); at most four groups on a first screen; navigation sizes (4 menus and 3 tools, a local
nav of 3 / 2 items, a menu column of 9, a Menu level of 12 rows, a Sections panel of 12); chrome on
the first screen (147 px phone, 92 px desktop; airport and corporate pages +48 / +52); and the small
print, tag and repetition rules of section 12.1. All are measured by
`scripts/qa/round15-budgets.mjs` and `e2e/round15-budgets.spec.ts`; the results are in
`docs/qa/fixes/round15.md`.
