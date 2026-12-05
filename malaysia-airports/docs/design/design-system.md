# Malaysia Airports design system

Version 2.1 ("Direction v2: premium, clean, app-like", with the round-ten additions), 5 December
2026. Concept prototype; not an official Malaysia Airports Holdings Berhad (MAHB) property. The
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

| Utility | Size (phone to desktop) / leading / tracking / weight | Use |
|---|---|---|
| `type-display-2xl` | 44–88 / 0.98 / −0.042em / Hanken 650 | The home or airport hero heading |
| `type-display-xl` | 38–72 / 1.0 / −0.038em / Hanken 650 | Landing page titles |
| `type-display-lg` | 32–56 / 1.04 / −0.032em / Hanken 650 | Page titles, section titles of landing pages |
| `type-display-md` | 26–40 / 1.08 / −0.026em / Hanken 650 | Section titles |
| `type-display-sm` | 22–28 / 1.15 / −0.02em / Hanken 650 | Card and panel titles, big numbers |
| `type-serif-xl/lg/md` | 36–68, 28–44, 22–30 / Fraunces 360–400 | An editorial phrase or pull quote, rarely |
| `type-title-lg/md/sm` | 22 / 18 / 16, Hanken 650 | Component titles |
| `type-lead` | 18–21 / 1.5 | One or two sentences under a hero or page title |
| `type-body-lg`, `type-body`, `type-body-sm` | 18, 16, 14 | Reading text (16 px minimum on phones) |
| `type-caption`, `type-eyebrow` | 13 | Meta lines; sentence-case eyebrows |
| `type-overline` | 12 / +0.16em / 650 capitals | One premium kicker per view (hero, feature band) |
| `type-data-xl … xs` | 24 … 11, Geist Mono | Times, gates, codes, amounts, board headers |

- **Hanken Grotesk** (licensed, self-hosted, 35 KB variable) sets every heading and all interface
  text. It is preloaded with `display: optional`, the rule Fraunces had while it set the `h1`: a
  late face never rewraps a big heading after first paint (it is used from the next view).
- **Fraunces** (67 KB, not preloaded, `display: optional`) is the rare editorial accent:
  `type-serif-*`, `font-serif` (alias `font-display`), used today on the design-system page and the
  404 page's Malay line. Never a whole page of headings. Round ten retired the serif wordmark with
  the made-up mark (section 10.4), and with it the 2 KB wordmark subset that every page preloaded:
  Hanken Grotesk is now the only preloaded font.
- **Geist Mono** (14 KB, a Basic Latin subset, on demand) for tabular figures.
- No font file was added in 2.0 or 2.1; round ten removed one (`src/fonts/index.ts`).
- Big type is confident, not loud: one display heading per view, a lead under it, then the work.
  Balanced wrapping on headings, pretty wrapping on paragraphs.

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

Round ten rewrote this section for client request 2 ("The pages look a bit boring, add motion where it
makes sense"). The system lives in `src/app/globals.css` (tokens in `@theme`, keyframes and the motion
block after the utilities); the reasoning, the full list of places and the measurements are in
`docs/qa/fixes/round10-motion.md`.

### 7.1 Rules

1. **Only compositor properties move**: `transform` (and the separate `translate` and `scale`),
   `opacity`, `clip-path` and `stroke-dashoffset`. Nothing animates layout, so motion cannot shift
   the page.
2. **Text never changes opacity.** Words move or are uncovered (`clip-path`) at full colour, so
   contrast holds on every frame and nothing is hidden from assistive technology. Only photographs,
   rings, dots and map marks fade. (One open exception, section 17.5: the network pages dim whole
   map markers, codes included.)
3. **Nothing is hidden before it plays.** A reveal that has not started holds its block 1.75 rem
   below its place, fully visible. Browsers without scroll-driven animations (Firefox today),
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
| `duration-reveal` (2.1) | 760 ms | A section rising into place as it scrolls into view |
| `duration-draw` (2.1) | 1100 ms | A line drawing itself (terminal map route, network map hub lines) |
| `duration-hero` (2.1) | 1800 ms | A hero photograph settling once as the page opens (polish 0: 2.4 s was too slow to notice) |
| `ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrances and hover |
| `ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Exits, a line drawing |
| `ease-settle` (2.1) | `cubic-bezier(0.16, 1, 0.3, 1)` | Long, soft landings: reveals, the hero, rows arriving |
| `ease-overshoot` (2.1) | `cubic-bezier(0.34, 1.45, 0.64, 1)` | Small marks only (map markers); never text or panels |
| `motion-rise` / `motion-nudge` (2.1) | 1.75 rem / 0.5 rem | How far a section rises; how far a bubble or menu group travels. A block may set its own rise (the KLIA notice rows use 1 rem) |
| `motion-hero-zoom` / `motion-photo-zoom` (2.1) | 1.1 / 1.1 | Start scale of a hero photograph, and of a card photograph as it fades up |
| `motion-stagger` (2.1) | 70 ms | Gap between siblings in a reveal (the sixth and later share the sixth's delay) |
| `animate-scale-in`, `animate-rise-in`, `animate-sheet-*`, `animate-pulse-ring` | | Dialog and popover entrances, sheets; the breathing dot (live boarding dot, coming-soon pill) |
| `animate-live-ring`, `animate-typing-dot` (2.1) | 2 s, 1.2 s, infinite | The ring round a boarding or final-call icon; the concierge's three thinking dots |

### 7.3 How a reveal starts (no script)

`reveal-group` (its children rise in turn) and `reveal-scope` (named descendants animate; the block
itself does not move) carry a scroll-driven trigger inside `@supports (animation-timeline: view())`.
The trigger's view timeline ends above the phone's bottom bar, and once 3 rem of the block is in
view it flips the inherited custom property `--reveal-play` from `paused` to `running`. The
descendants run ordinary time-based animations, held at their first frame by a style query
(`@container style(--reveal-play: paused)`) until then. Two things to know before adding one:

- `animation-play-state: var(--reveal-play)` does not work: a value set by an animation is
  "animation-tainted" and ignored in `animation-*` properties. Hence the style query.
- A view timeline belongs to the nearest scroll container, and `overflow: hidden` makes one. A
  revealed block must never sit inside `overflow: hidden`; use `overflow-clip`, which clips the same
  way and is not a scroll container.

### 7.4 Classes and where they are used

| Class | What moves | Where |
|---|---|---|
| `hero-settle` | The photograph eases from 110 % to its size over 1.8 s | `HeroMedia` heroes (home, airport overview, coming-soon and network pages) and the service pages' place band (`PlaceBand`) |
| `draw-in` | A gold hairline draws from the start edge (760 ms, after 240 ms) | The hero eyebrow on the home and page heroes |
| `reveal-group` | Children rise 1.75 rem into place, 70 ms apart | Section headings; home rails, gateways, stats, shop showcase, concierge examples; airport overview cards, services and contacts; KLIA's compact notice rows (1 rem); the transport options list; coming-soon promises, "Ready now" and "Where this page is ready"; network page cards; the directory's lower groups |
| `reveal-scope` | Nothing itself; starts the named classes inside it | The home network band, the network pages' coming-soon band, the directory's map figure |
| `reveal-photo` | A card photograph fades up from midnight and settles from 110 % | Inside a reveal only (`Card`, `MediaCard`, `DestinationCard`, transport option cards); elsewhere the class does nothing |
| `reveal-rule` | A heading's gold hairline draws | `SectionHeading`, the coming-soon band |
| `answer-rise` | The answer card over a place band rises from it on load (160 ms after load) | Service pages with a published answer (KLIA transport's fares card) |
| `arrive-flip` | A flight row flips down from its top edge like a split-flap board (420 ms), 40 ms apart; the eleventh and later share the tenth's delay | Flight board rows, "Departing now", the home board preview (in a scope, on view). A row that has flipped is marked `data-arrived`, so a layout switch does not replay it |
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

### 7.5 Script-assisted motion (two places)

Everything above is CSS. Two client components that already re-order or re-mount their content add
a little script, and both do nothing under reduced motion (either source):

- **Transport options sort** (`src/components/transport/transport-planner.tsx`, polish 1 and 3):
  when the sort or a filter changes, each card glides from its old place to its new one (420 ms) and
  a new card rises in with a clip from its top (360 ms), with the Web Animations API from a
  `useLayoutEffect` (measure, commit, animate from the old place). No opacity. View transitions were
  tried first and dropped: the controlled radio changed a frame late.
- **Board rows** (`src/components/flights/flight-board.tsx`, polish 2): `useArrivedRows` marks a row
  `data-arrived` when its flip ends, so a row shown again after `display: none` (the board switching
  between table and stacked rows) does not flip a second time. A flight that newly appears still
  flips.

### 7.6 What is not animated, on purpose

- Text opacity, anywhere; the `h1`, the hero words and the first screen.
- Page transitions (view transitions between routes): they take pointer events away while they run
  and add a frame to every navigation, and this site is used against the clock.
- Parallax, background loops other than the key pages' heroes (section 7.8), a pulsing hub ring,
  numbers counting up, typewriter text. Video plays only in those heroes, muted, after the page has
  loaded, and never under reduced motion, Save-Data or 2G.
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

### 7.8 Moving heroes (round 11)

Client request 2 of round eleven: "The homepage, main image need to be a motion rather than a still
frame. In fact do so for all key sites pages". The code is `src/components/ui/hero-motion*.ts(x)`, the
clips and the list of key pages `src/content/videos.ts`, the rules in `src/app/globals.css` (motion
block); the log, the footage search and the measurements are in `docs/qa/fixes/round11.md`, "Hero
motion", and `docs/design/photography.md`, "Video (round 11)".

**Which pages.** The key pages: the home, the overviews of the five full airports (KLIA, Penang,
Langkawi, Kota Kinabalu, Kuching), KLIA transport, the seven network pages (flights, transport,
parking, shops and food, facilities, terminal maps, lounges) and the corporate home (a large
`PageHero` with a photograph always moves, so the guides hub does too). Coming-soon pages, the
service pages' bands elsewhere and every other photograph stay still.

**Two kinds of movement.**

| Kind | What moves | Where |
|---|---|---|
| Clip | A licensed Commons clip (6 to 12 s, closed without a jump: played forward and back with eased turns, or its seam cross-faded where the two ends show the same view; graded like the photographs, no sound) plays over its poster, its own first frame. The poster is the page's LCP element; the clip is attached only after the window's `load`, while the hero is in view, and fades in on its first frame (700 ms opacity on the picture, never on text). | The pages listed in `HERO_MOTION` with a clip id (section 7.8 table in round11.md) |
| Drift | The picture pushes in from 103 % to 110 % and drifts under 2 % up and to the left over 26 s (`--duration-drift`), then back, ease-in-out, `transform` only, never showing an edge. Polish 0: once a clip plays, its layer stops drifting and rests at 103 % (the clip is the motion; the push softened 1280 px footage). | Every moving hero (a clip hero until its clip plays, or always where the clip may not load) |

**Rules.**

1. **Nothing in the first paint waits for motion.** The poster or photograph is server-rendered,
   preloaded and painted from its first frame as before; the `h1` and the words are static HTML; the
   `<video>` is in the HTML with no source (`preload="none"`). No layout depends on motion, so CLS is
   unchanged.
2. **The clip loads only when it should**: after `load`, in view, the tab visible, not paused, and
   never under reduced motion (the system setting or the Display setting), Save-Data, a 2G-class
   connection or (polish 0) a phone on 3G (`hero-motion-rules.ts`, unit-tested). Under Save-Data, 2G
   or a phone's 3G the poster still drifts
   (no extra bytes); under reduced motion nothing moves and there is no button.
3. **Pause is always there** (WCAG 2.2.2): a 40 px (44 px on touch) dark glass disc with a light
   pause or play icon, in one place on every hero (polish 0): from 768 px the bottom right corner,
   8 px from the hero's foot, with the credit beside it to its left; on a phone the top right corner
   of the picture's band. Shown only where motion is allowed. Its name says what pressing does ("Pause
   the background video" / "Jeda video latar"; "... motion" / "gerakan latar" for a drift), a polite
   status line confirms the change, and the choice holds for the session on every key page.
4. **It rests when nobody sees it**: out of view or in a hidden tab the clip pauses and the drift
   stops (`data-offscreen`).
5. **Text over moving pictures keeps 4.5:1 on every frame**: the scrims are the photographs' scrims;
   each clip was sampled at 12 frames with the pixel contrast method behind every word that sits on
   it, and a clip's framing and shade are tuned like a photograph's (`HERO_FRAMING`,
   `HOME_HERO_FRAMING`).
6. **Credited like a photograph**: a short "Video: author, licence" line on the hero, the full credit
   on `/credits` (author, licence, the part of the original used, "Trimmed, colour-graded and
   re-encoded"), and a network page under a clip says "Illustrative video: ..." as it says
   "Illustrative photograph: ..." under a photograph.
7. **Small**: the button is the only client code (one component; its look is in CSS), and every clip
   file is at most 2.5 MB (desktop) or under 1 MB (phone); `public/video` stays within 15 MB
   (`videos.test.ts`).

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
any one photograph under a tenth of the coming-soon pages, and no page ever shows another airport's
photograph. When the photograph is not of the airport's own terminal, the hero says so in words
under the lead: "Illustrative photograph: …" or, for a place, "Illustrative photograph of the
region, not of the airport: …" (Malay "Gambar hiasan …"). The credit stays on the photograph.

- **Cards of ready airports** ("Where this page is ready", network-page cards):
  `cardImageFor(slug, section)` shows the airport's own place only, chosen per section for Penang,
  Langkawi, Kuching, Kota Kinabalu and KLIA (`CARD_IMAGES`); other airports use their directory
  crop, and an airport without one gets a midnight gradient with the section's line icon. The words
  sit on `scrim-behind` with `--scrim-behind-fade: 2rem`, so the scrim stays behind the words and
  the rest of the photograph stays clear.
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
| Pucuk rebung rule | "Bamboo shoot": the row of triangles found on the borders and head panel of songket and batik cloth | A 6 px gold hairline under a hero or card (`Separator variant="rebung"`, `RebungRule`); a 20 px version for the edge of a band. As in cloth, it belongs at an edge. |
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

### 10.4 Logo (round 10)

**Client decision (round 10, request 3: "Add mahb logo instead of made up one"):** the prototype's
original mark (pucuk rebung chevrons under a gold lozenge, with a Fraunces wordmark) is retired and
the Malaysia Airports logo is used in its place, in this private concept presentation only. The
name and logo are trademarks of Malaysia Airports Holdings Berhad. Three things stay on every page
because of that:

- the "Concept prototype, not an official Malaysia Airports website" banner in the header;
- the footer's trademark line (`footer.trademark`): "The Malaysia Airports name and logo are
  trademarks of Malaysia Airports Holdings Berhad, used in this private concept presentation";
- the logo's own entry on /credits, with the source file linked and Malaysia Airports named as owner.

**Files.** `MahbLogo` (`src/components/art/mahb-logo.tsx`) shows one of four vector traces of the
official PNG (malaysiaairports.com.my/Logo.png), kept in `src/components/art/mahb/`:

| File | Version | Artwork (SVG units) |
|---|---|---|
| `mahb-logo.svg` | Full colour, in the three colours sampled from the PNG: orange `#F26D24` (the tower), blue `#1664A8` (the runway and "AIRPORTS") and black `#231F20` | 5496 x 2059 (13,135 bytes, 5,225 gzip) |
| `mahb-symbol.svg` | Symbol in full colour: the tower and aircraft alone | 1644 x 2059 |

Each colour layer was traced on its own (potrace, then svgo) and compared with the PNG: every layer
scored 0.991 to 0.993 on soft overlap and on hard overlap at 4x, against a 0.98 target (orange is
0.956 at a hard 1x threshold, an artefact of its half-pixel edges that untouched potrace output
shares). Method and measurements: `docs/qa/fixes/round10-brand-map.md`.

**Which version (round 11, client request 3: "Some strapline that shows mahb logo is white, make
it consistently the dark blue color").** Only the official full-colour logo is used, always on white.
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
pure black; the gold rule under the current section is `gold-ink` (6.2:1). The bar no longer turns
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
| Stat, Skeleton, Separator, Kbd, Section, Container | Stat labels in caption weight; skeletons on `fill`; Separator **`gold`** (new) fading gold rule; Section tones **`ivory`** and **`midnight`** (new), bands without rules. | Skeletons are hidden from assistive technology; one status message per loading region. |

### 11.2 Domain components (`src/components/common`)

Owned by the page and shell teams; they inherit the v2 tokens automatically. PageHeader,
Breadcrumbs, SectionHeading, QuickAction, NoticeCard, ProvenanceTag, ProvenanceLegend, SourceNote,
KeyFact, NotPublished, DemoDataBanner, Freshness, FlightStatusChip, TerminalBadge, AirportCode,
LocalTime, EmptyState, LocaleLink, ExternalLink and TranslationNotice keep their behaviour. Next
steps for those teams: QuickAction tiles with photographs (`CardMedia` or `MediaCard`), the board
on `StatusPill`, `PageHeader` over `HeroMedia` on landing pages.

### 11.3 Added in round 10

| Component | Where | Usage rules |
|---|---|---|
| **MahbLogo** (`src/components/art/mahb-logo.tsx`) | Header, menu, footer, 404, credits, design system | Always full colour (round 11). `plate` (`true`, `'dark'` or none) and `plateClassName` for its white plate; `MAHB_LOGO_TAB` for the header's white tab; `variant` `full` or `symbol`; `alt`; `lazy` off the first screen. Section 10.4. |
| **NetworkMap** (`src/components/airport/network-map.tsx`) | Airports directory (`codes="all"`, `linkMarkers`), home network band, network pages' coming-soon band | Two `<svg role="img">` panels with alternative text; `highlight` and `dimOpacity` (default 0.22) for a subset. Never interactive on its own: the list beside it is the control. Section 17. |
| **NetworkMapBackdrop** (`network-map-backdrop.tsx`, server only) | Passed to `NetworkMap` as `backdrops` | Draws the coastlines with `<use href>` into the static coast file, so they are in neither the HTML nor the JavaScript. |
| **ComingSoonPage**, `ComingSoonRoute` (`src/components/coming-soon/coming-soon-page.tsx`) | Every airport section route without content | Server only. A section route renders `ComingSoonRoute` when the airport has no page of its own: the coming-soon page for a known airport, the 404 otherwise. Section 16. |
| **SectionHub** (`section-hub.tsx`) | The seven network pages (`/flights` and the others) | Server only; the only client code is the shared airport picker. Section 16.3. |
| **ComingSoonBadge** | Coming-soon heroes | A gold pill with a breathing dot (`motion-ok:` only). Words always present. |
| **HeroMedia** `phoneBand` (new prop) | Coming-soon and network pages | On phones the photograph becomes a clear 240 px band above the words, which start on midnight. Section 13. |
| **AirportVignette** `kind="stolport"` (new drawing) | STOLports without a drawing of their own | Section 10.1. |
| `reveal-group`, `reveal-scope` and the other motion classes | Section 7.4 | CSS only; a revealed block never sits inside `overflow: hidden`. |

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
| 1.4.3 Contrast (minimum) | All text pairs at least 4.84:1 in every theme and scope, including text over glass and scrims composited on white and black photographs (section 2.4). Round 10 measured text over the real photographs at 0 runs under 4.5:1 (lowest 5.23:1 settled, 5.29:1 at the first frame and halfway through every animation). One known breach of our own rule, not of WCAG: the network pages dim the codes of airports a section is not ready at to 45 % (about 2:1); text in a picture is exempt from 1.4.3, but the fix is open (section 17.5) |
| 1.4.4 Resize text | Text-size setting (100, 112.5, 125%) and browser zoom to 200% without loss; sizes in `rem` |
| 1.4.10 Reflow | No horizontal page scroll at 320 CSS px; boards reflow to stacked rows |
| 1.4.11 Non-text contrast | Form-field boundaries, focus rings and status borders at least 3.08:1. Buttons are identified by their label and fill, not a boundary. |
| 1.4.12 Text spacing | No fixed heights on text containers; chips and buttons grow |
| 1.4.13 Content on hover or focus | Tooltips are dismissible, hoverable and persistent (Radix) |
| 2.1.1 Keyboard, 2.1.2 No trap | Native controls first; Radix primitives for dialogs, popovers, tabs and accordions; scroll regions are focusable |
| 2.3.3, 2.2.2 Motion | System and in-app reduced motion zero every duration token and remove the reveal, draw and settle animations (final state at once); the two script-assisted pieces (the transport sort glide and the board's arrival mark) do nothing under either setting; `motion-ok:` guards every transform; text never fades; the only endless motion is the live ring, the thinking dots and the coming-soon dot, all small and stopped by reduced motion. Measured: complete in every state on 180 loads (section 7.7) |
| 2.4.1 Bypass blocks | Skip link as the first focusable element |
| 2.4.7 Focus visible, 2.4.11 Focus not obscured, 2.4.13 Focus appearance | Dedicated focus colour (light orchid over media), 2 to 3 px ring, scroll padding under the sticky header |
| 2.5.8 Target size | 44 px primary targets on touch; 24 px floor |
| 3.1.1, 3.1.2 Language | `<html lang>` from the route; Malay phrases inside English pages are marked `lang="ms"` |
| 3.3.1, 3.3.2 Errors and labels | Every input labelled; errors in text, linked to the field |
| 4.1.2 Name, role, value | Icon buttons require a label; toggles expose pressed and checked state |
| 4.1.3 Status messages | Polite live regions for freshness, result counts and loading; never more than one announcement per update |

Also supported: Windows forced-colours mode, `prefers-reduced-transparency`, a stylesheet-only
dark theme for visitors without JavaScript, and print styles for guidance pages.

## 16. Coming-soon and network page patterns (round 10)

Client request 4 asked for a page wherever a link was broken or led nowhere, saying what it will
show, marked "coming soon", with a striking photograph. The build log is
`docs/qa/fixes/round10-pages.md`.

### 16.1 The coming-soon notion

- **Content exists** keeps its old meaning: `hasSection` and `SectionAvailability`
  (`src/components/shell/sections.ts`) say a section has content at an airport. The navigation,
  the concierge, search and the sitemap all use it.
- **Coming soon** is a separate state: `isComingSoon(availability, airport, section)` is true for a
  known airport without that section's content. The overview is never coming soon.
- **Every URL is a page.** Each section route prerenders all 39 airports. An airport with content
  renders its page; any other known airport renders the coming-soon page at the same, real URL
  (`/en/kch/parking`); an unknown code is still a 404. The old notice URL
  (`/[lang]/airports/not-published?airport=…&section=…`) answers 308 to the real URL.
- **Navigation shows every section.** The airport's section navigation lists the ready sections
  first, then a hairline and the coming-soon ones: each a dashed pill (shape, not colour alone)
  that reads ", Coming soon" to screen readers, under a "Coming soon" caption on phones and tablets
  (from `lg` the hairline alone, so the Malay bar fits). The overview's cards and the airport bar's
  sections panel mark coming-soon sections the same way (dashed, `data-coming-soon`), and the phone menu adds "Coming soon
  for {airport}" under an item with no content at the chosen airport. Changing airport keeps the
  section.
- **With no airport chosen**, the header, the phone bar and the home tiles lead to the section's
  network page (`PRIMARY_NAV[].hub`), not to the bare airport chooser.
- **Typed addresses** (`/contact`, `/faq`, `/klia`, `/ms/parkir`, `/kul/departures` and the others)
  answer 307 to the page that answers them: 35 network shortcuts and 9 airport shortcuts
  (`src/lib/seo/shortcut-redirects.ts`).

### 16.2 Anatomy of a coming-soon page

One server component for every section, airport and language
(`src/components/coming-soon/coming-soon-page.tsx`), in the airport layout like every airport
page (header, airport bar, section navigation with this section current and marked, breadcrumbs,
phone bar). From the top:

1. **Hero** (`HeroMedia`, left scrim, preloaded and credited; `phoneBand` on phones). The words
   hang from the top of the hero (`HERO_TOP`): anchored at the bottom, lines that arrived late
   pushed the title up while a long page was still being parsed. The `ComingSoonBadge`; a kicker
   with the airport's kind and place ("Domestic airport · Mukah, Sarawak"); the `h1` ("Parking at
   Kuching"; Malay "Parkir di Kuching"); one honest line; a gold link to "What is ready now" and a
   link to "Where to check today"; the illustrative-photograph caption where it applies (section
   8.1).
2. **Why it is not here yet**: one line with the prototype's rule (only first-hand, checked
   content) and a link to the airport's own list of gaps on the about page where it has one.
3. **What this page will show**: a midnight band whose gold rule draws in, with four numbered
   promises for the section, each with an icon, rising in turn. At a STOLport it says so, promises
   two things that fit a rural airstrip (no car parks, kiosks or fuel are promised) and shows the
   STOLport drawing (section 10.1).
4. **Ready now for {airport}** (`#ready-now`): the overview, each section with content and, where
   the airport has a content file, the transit basics page. The flight board is marked
   "Demonstration data".
5. **Where this page is ready**: the nearest three airports with that section, as photo cards
   (section 8.1).
6. **Where to check today** (`#where-to-check`): the airport's own page on the official website
   where the source registry has one (KLIA, Penang), otherwise the group site with "The group site,
   not a page for this airport"; the group phone line from the content layer; "Ask a question"
   (the concierge).

Rules:

- **No facts.** A coming-soon page states nothing about the airport that the content layer does not
  hold: its name, kind and place, what is ready, and where to ask. The promises describe the
  finished page, not the airport.
- **Out of search.** Its own title ("Parking at Kuching: coming soon"; Malay "…: akan datang") and
  description, canonical and alternates like every page, `noindex, follow`, and not in the sitemap.
- **Copy** lives in the `comingSoonPages` namespace (server only, scoped to these pages), with the
  navigation's few words in `shellExtras.comingSoon`.
- The static-shell rules hold: no clock, no random values, no page-level Suspense, the `h1` in the
  first flush. The page has no client code of its own.

### 16.3 Anatomy of a network page

Seven pages, one component (`SectionHub` in `src/components/coming-soon/section-hub.tsx`): Flights
(`/flights`), At the airport (`/facilities`: facilities, terminal maps, lounges and transit), Terminal
maps (`/map`), Lounges (`/lounges`), Shops and food (`/shop-dine`), Transport and parking
(`/transport`: both sections) and Parking (`/parking`). From the top:

1. **Hero**: the network page's photograph (section 8.1), "Across Malaysia Airports", the title,
   a lead and "Choose your airport": the shared airport picker, which continues to the section at
   the chosen airport.
2. On Flights, the demonstration-data callout.
3. **Ready now**: photo cards for the ready airports the library has photographs of, in a bento
   grid whose spans always fill rows of three, each with chips for its ready sections; the other
   ready airports as compact cards under them. A phone shows three photo cards and moves the rest
   into the compact list.
4. **Coming soon**: a midnight band with the count, the network map (section 17) across the band at
   the directory's size, with the ready airports at full strength and the others as dashed
   outlines (their codes at full strength), and every other airport as a dashed chip right under
   its own panel (Peninsular Malaysia; Sabah, Sarawak and Labuan), each opening its coming-soon page.
   Hovering or focusing a chip lights that airport's marker (a CSS `:has()` rule; no script); from
   1280 px the map and every chip fit one screen (round 11).
5. **Why some airports are coming soon**.

Network pages are indexable and in the sitemap. Their only client code is the airport picker the
header already ships.

### 16.4 Measured results

From `docs/qa/verification.md`, round ten (build 2):

- All 702 airport and section URLs in both languages answer 200; 538 of them are coming-soon pages
  (269 per language). Static crawl: 1,028 pages and 3,482 links, 0 broken; rendered crawl: 301
  pages and 1,791 links, 0 broken.
- axe: 0 violations on 464 loads of 58 page types, coming-soon and network pages included, in both
  languages and themes.
- Text over the new heroes: 4,268 runs, none under 4.5:1, lowest 6.39:1 (section 8.1).
- Lighthouse mobile, Kuching parking (a coming-soon page): performance 94, LCP 3.05 s (the hero
  photograph), TBT 46 ms, CLS 0.
- First-load JavaScript: 165.0 KB gzip on each network page, less than the corporate pages.
- One coming-soon page is about 255 to 270 KB of HTML, 48 KB gzip, most of it the shell and the
  airport layout every airport page carries. The 538 pages took the static HTML from 72.6 MB to
  224.2 MB (907 files).

### 16.5 Judgement and open items

The design critique after the last polish pass (`docs/design/critique-round10-4.md`) scored the
coming-soon pages 9.0 and the network pages 8.0 of 10, with no blockers. What it still asks for,
as judgement rather than measurement:

- The network pages' map band: the map shrank to 683 x 307 px at 1440 to sit beside the chips,
  leaving empty midnight under it (section 17.5).
- KLIA's "Where this page is ready" card shows the same jets photograph on 251 of 269 coming-soon
  pages; it should change with the section, as Penang's card already does.
- Island and remote airports (Labuan, Mulu) get the generic transport promise; their real
  questions are the ferry and the river.
- The aviation photograph still opens Pangkor's and Labuan's pages (14 per language); Kapit's wharf
  opens 27 of 269 (10.0 %, at the unit test's ceiling).
- A lone "Ready now" card at airports with only an overview; grey photo cards on the flights page
  on a phone; Kuantan's beach cropped out at 1440.
- Upper-case airport codes (`/en/KUL`) still answer 404.

## 17. The network map (round 10)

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
- **Open, measured:**
  - The test "every hub line is drawn to its end" fails intermittently on the directory with four
    workers (39 of 40 repeats passed).
  - The directory's main thread: TBT 355 ms in Lighthouse mobile, the map hydrating with the 39
    cards; the page to profile first.
- **Open, judgement** (round 11): on a phone the Kelabit highlands stay a cluster (eight STOLports
  within about 30 px), named on hover and in the list; the peninsula at half the column carries
  13 names in 155 px.
