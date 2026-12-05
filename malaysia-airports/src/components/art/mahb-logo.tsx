import { cn } from '@/lib/cn';
import logoColour from './mahb/mahb-logo.svg';
import symbolColour from './mahb/mahb-symbol.svg';

/**
 * The Malaysia Airports logo (round 10, client request 3). The client asked for MAHB's own logo in
 * place of the prototype's made-up mark and serif wordmark; it is used with the client's consent in
 * this private concept presentation, and the concept-prototype banner stays. The name and logo are
 * trademarks of Malaysia Airports Holdings Berhad (credited in the footer and on /[lang]/credits).
 *
 * The files in `./mahb/` are vector traces of the official PNG
 * (https://www.malaysiaairports.com.my/Logo.png), one colour layer at a time, in MAHB's own colours
 * sampled from that file: orange #F26D24, blue #1664A8, black #231F20. Tracing and measurements:
 * docs/qa/fixes/round10-brand-map.md.
 *
 * Round 11 (client request 3: "Some strapline that shows mahb logo is white, make it consistently
 * the dark blue color"): the logo only ever appears in its official full colour, always on white.
 * The white reversed version and its files are gone. Where the surface is not white, the logo sits
 * on a white plate (`plate`, the `logo-plate` token, white in every theme and scope):
 * - `plate={false}` (default): the caller guarantees a white ground (the header's logo tab, /credits).
 * - `plate`: a white plate on a midnight band or a photograph, in both themes (the footer).
 * - `plate="dark"`: the plate shows only in the dark theme, for a surface that is white in the
 *   light theme and midnight in the dark one (the menu). It keeps its padding in both themes, so
 *   nothing moves when the theme changes.
 * `variant="symbol"`: the tower and aircraft alone, for small sizes (and the app icons).
 *
 * Size it by height (`className="h-10"`); the width follows the artwork's proportions. Keep clear
 * space of at least a quarter of its height on every side: a plate's padding is that clear space
 * (`plateClassName`, default `p-2.5` for the 40 px logo). It is an image named "Malaysia Airports"
 * unless `alt` says otherwise (`alt=""` where a link around it already carries the name).
 *
 * @example <MahbLogo plate lazy className="h-12" plateClassName="p-3" />
 */
export interface MahbLogoProps {
  variant?: 'full' | 'symbol';
  /** The white plate under the logo: none (default; the ground is already white), always, or in the dark theme only. */
  plate?: boolean | 'dark';
  /** The plate's padding (its clear space: a quarter of the logo's height) and placement. */
  plateClassName?: string;
  /** Height classes, plus any display classes (`hidden sm:block`). */
  className?: string;
  /** Accessible name; `''` makes it decorative. */
  alt?: string;
  /** For a logo that is not on the first screen, or hidden until a breakpoint. */
  lazy?: boolean;
}

/** Artwork size in the SVG's own units (quarter pixels of the 1798 x 1116 source, cropped to the art). */
const SIZE = { full: { width: 5496, height: 2059 }, symbol: { width: 1644, height: 2059 } } as const;
const FILES = { full: logoColour, symbol: symbolColour } as const;

/** The official name: what the logo says. */
export const MAHB_LOGO_NAME = 'Malaysia Airports';

/**
 * The header's logo tab (round 11): the home link as a white tab the full height of the bar, with
 * rounded lower corners, so the logo keeps its clear space and its white ground over the midnight
 * bar of the dark theme and over a hero photograph or video. In the light theme the bar is white
 * too and the tab all but disappears; the logo then lines up with the page's left edge (the tab
 * reaches into the gutter by its own padding), while in the dark theme the tab itself starts at
 * that edge. Used by the site header and the global 404.
 */
export const MAHB_LOGO_TAB = cn(
  'flex h-full shrink-0 items-center self-stretch rounded-b-xl bg-logo-plate px-2.5 forced-color-adjust-none sm:px-3',
  '-ml-2.5 sm:-ml-3 dark:ml-0 dark:shadow-[0_10px_24px_-14px_rgb(0_0_0/0.7)]',
);

const srcOf = (file: string | { src: string }): string => (typeof file === 'string' ? file : file.src);

export function MahbLogo({ variant = 'full', plate = false, plateClassName, className, alt = MAHB_LOGO_NAME, lazy = false }: MahbLogoProps) {
  const size = SIZE[variant];
  const image = (
    // eslint-disable-next-line @next/next/no-img-element -- a static vector file; next/image would add client code and nothing else
    <img
      src={srcOf(FILES[variant])}
      width={size.width}
      height={size.height}
      alt={alt}
      loading={lazy ? 'lazy' : undefined}
      decoding="async"
      draggable={false}
      data-mahb-logo={variant}
      className={cn('block h-10 w-auto max-w-none shrink-0 select-none', className)}
    />
  );
  if (!plate) return image;
  return (
    <span
      data-mahb-logo-plate={plate === 'dark' ? 'dark' : ''}
      className={cn(
        // Forced colours would repaint the plate in the system's colours; it stays white.
        'inline-flex shrink-0 rounded-xl p-2.5 forced-color-adjust-none',
        plate === 'dark' ? 'dark:bg-logo-plate' : 'bg-logo-plate shadow-[0_10px_28px_-16px_rgb(0_0_0/0.6)]',
        plateClassName,
      )}
    >
      {image}
    </span>
  );
}
