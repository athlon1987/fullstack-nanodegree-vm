/**
 * Motion tokens for JavaScript (round 14, spec 7.2 item 4). They mirror the CSS tokens in
 * `src/app/globals.css` (`--ease-out`, `--ease-settle`, `--duration-*`, `--motion-*`), so a list that
 * Motion animates and a card that CSS animates move alike. Durations are in seconds (Motion's unit),
 * distances in CSS pixels.
 *
 * A plain module: Server and Client Components may both import it (through `@/lib/motion`).
 */

/** A cubic Bézier curve, as Motion takes it (`ease: EASE_OUT`). */
export type CubicBezier = readonly [number, number, number, number];

/** Quick out, soft landing: reveals, entries, the general ease (`--ease-out`). */
export const EASE_OUT: CubicBezier = [0.22, 1, 0.36, 1];
/** A longer settle: photographs easing to their size (`--ease-settle`). */
export const EASE_SETTLE: CubicBezier = [0.16, 1, 0.3, 1];

/** Durations in seconds. Every one of them is zero under reduced motion (`RouteMotion` and `Reveal` see to it). */
export const DUR = {
  /** Press feedback, a chevron nudge, a leaving tile (`--duration-fast`, 140 ms). */
  fast: 0.14,
  /** Hover lift, an appended board row, a pill dropping in (`--duration-base`, 240 ms). */
  base: 0.24,
  /** Larger panels (`--duration-slow`, 420 ms). */
  slow: 0.42,
  /** A block or a grid rising into place as it scrolls into view (`--duration-reveal`, 700 ms). */
  reveal: 0.7,
  /** A card photograph fading up from midnight inside a reveal (spec 7.4: 1.1 s). */
  photo: 1.1,
  /** A list replaced by a filter change; a grid crossfading (`--duration-crossfade`, 160 ms). */
  crossfade: 0.16,
  /** A board row's one accent flash when its status changes (`--duration-flash`, 1.2 s; CSS, `motion-ok` only). */
  flash: 1.2,
} as const;

/** How far a revealed block or card rises into place, in px (`--motion-rise`, 1.5rem). */
export const RISE = 24;
/** How far an appended board row or a new tile rises, in px (`--motion-rise-row`, 0.75rem). */
export const RISE_ROW = 12;
/** Where a card photograph starts as its card is revealed (spec 7.4: 1.06 → 1). */
export const PHOTO_ZOOM = 1.06;
/** The step between siblings in a revealed grid, in seconds (`--motion-stagger`, 60 ms). */
export const STAGGER = 0.06;
/** The sixth and later children share the sixth's delay (spec 7.2: stagger capped at 6). */
export const STAGGER_CAP = 6;
/** The step between appended board rows, in seconds (`--motion-stagger-list`, 30 ms). */
export const LIST_STAGGER = 0.03;
/** Tiles that stay glide to their new place (spec 7.4, the directory with `features="layout"`). */
export const SPRING_LAYOUT = { type: 'spring', stiffness: 380, damping: 38 } as const;

/**
 * Marks a photograph inside `<Reveal photo>`: spread it on the image (`<Image {...revealPhoto} />`)
 * and it fades up from midnight while it scales from `PHOTO_ZOOM` to 1 over `DUR.photo`, with its card.
 */
export const revealPhoto = { 'data-reveal-photo': '' } as const;

/**
 * When a hidden block plays: once this share of it is in the viewport (spec 7.2: 12 %), or, for a block
 * much taller than the window, once it has come this share of the window's height into view, whichever
 * is first (a 2,000 px grid on a phone would otherwise show a blank 240 px band before it plays).
 */
export const REVEAL_AT = 0.12;
