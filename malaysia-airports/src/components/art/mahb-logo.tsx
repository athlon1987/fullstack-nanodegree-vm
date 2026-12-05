import { cn } from '@/lib/cn';
import logoColour from './mahb/mahb-logo.svg';
import logoReversed from './mahb/mahb-logo-reversed.svg';
import symbolColour from './mahb/mahb-symbol.svg';
import symbolReversed from './mahb/mahb-symbol-reversed.svg';

/**
 * The Malaysia Airports logo (round 10, client request 3). The client asked for MAHB's own logo in
 * place of the prototype's made-up mark and serif wordmark; it is used with the client's consent in
 * this private concept presentation, and the concept-prototype banner stays. The name and logo are
 * trademarks of Malaysia Airports Holdings Berhad (credited in the footer and on /[lang]/credits).
 *
 * The files in `./mahb/` are vector traces of the official PNG
 * (https://www.malaysiaairports.com.my/Logo.png), one colour layer at a time, in MAHB's own colours
 * sampled from that file: orange #F26D24, blue #1664A8, black #231F20. Tracing, measurements and
 * the choice of the reversed version: docs/qa/fixes/round10-brand-map.md.
 *
 * - `colour`: the full-colour logo, for light surfaces only.
 * - `reversed`: for the midnight header, footer and menu, photographs and dark surfaces. The black
 *   and the blue become white; the orange tower stays (it reads on navy, the blue does not).
 * - `auto`: colour on light surfaces, reversed in the dark theme and inside an `on-media` scope.
 * - `variant="symbol"`: the tower and aircraft alone, for small sizes (and the app icons).
 *
 * Size it by height (`className="h-10"`); the width follows the artwork's proportions. Keep clear
 * space of at least a quarter of its height on every side. It is an image named "Malaysia
 * Airports" unless `alt` says otherwise (`alt=""` where a link around it already carries the name).
 *
 * @example <LocaleLink href="/" aria-label={t('shell.homeLabel', { name })}><MahbLogo tone="reversed" className="h-10" /></LocaleLink>
 */
export interface MahbLogoProps {
  tone?: 'colour' | 'reversed' | 'auto';
  variant?: 'full' | 'symbol';
  /** Height classes, plus any display classes (`hidden sm:block`). */
  className?: string;
  /** Accessible name; `''` makes it decorative. */
  alt?: string;
  /** For a logo that is not on the first screen, or hidden until a breakpoint. */
  lazy?: boolean;
}

/** Artwork size in the SVG's own units (quarter pixels of the 1798 x 1116 source, cropped to the art). */
const SIZE = { full: { width: 5496, height: 2059 }, symbol: { width: 1644, height: 2059 } } as const;
const FILES = {
  full: { colour: logoColour, reversed: logoReversed },
  symbol: { colour: symbolColour, reversed: symbolReversed },
} as const;

/** The official name: what the logo says. */
export const MAHB_LOGO_NAME = 'Malaysia Airports';

const srcOf = (file: string | { src: string }): string => (typeof file === 'string' ? file : file.src);

export function MahbLogo({ tone = 'reversed', variant = 'full', className, alt = MAHB_LOGO_NAME, lazy = false }: MahbLogoProps) {
  const size = SIZE[variant];
  const image = (which: 'colour' | 'reversed', extra?: string) => (
    // eslint-disable-next-line @next/next/no-img-element -- a static vector file; next/image would add client code and nothing else
    <img
      src={srcOf(FILES[variant][which])}
      width={size.width}
      height={size.height}
      alt={alt}
      loading={lazy ? 'lazy' : undefined}
      decoding="async"
      draggable={false}
      className={cn('block h-10 w-auto max-w-none shrink-0 select-none', className, extra)}
    />
  );
  if (tone !== 'auto') return image(tone);
  return (
    <>
      {image('colour', 'dark:hidden on-media:hidden')}
      {image('reversed', 'hidden dark:block on-media:block')}
    </>
  );
}
