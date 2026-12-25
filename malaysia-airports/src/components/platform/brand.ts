/**
 * Brand colours for places CSS cannot reach: the web app manifest and the generated Open Graph
 * image. Each value is a token from `src/app/globals.css` (light theme unless noted);
 * `brand.test.ts` fails if they drift apart.
 */
export const BRAND_COLORS = {
  /** `--color-page`: splash screen and browser chrome. */
  page: '#ffffff',
  /** `--color-primary`. */
  primary: '#0071e3',
  /** `--color-on-primary`. */
  onPrimary: '#ffffff',
  /** `--color-gold` (dark theme). */
  goldOnDark: '#0071e3',
  /** `--color-page` (dark theme). */
  pageDark: '#000000',
} as const;

/**
 * Icon files in `src/app`. Round 10: generated from Malaysia Airports' own symbol (the tower and
 * aircraft, full colour on a white tile) by `assets/render-brand-assets.mjs`.
 */
export const APP_ICONS = {
  /** Rounded tile, transparent corners, for `purpose: any`. */
  any192: '/icon1.png',
  any512: '/icon2.png',
  /** Full-bleed tile with the symbol inside the safe zone: Apple touch icon and maskable icon. */
  maskable512: '/apple-icon.png',
} as const;
