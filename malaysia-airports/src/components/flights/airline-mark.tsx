import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { airlineMark } from '@/lib/logos/marks';

export interface AirlineMarkProps {
  /** IATA airline code: `MH`, `ak`. */
  code: string;
  /**
   * `row`: the board row's plate, which follows the row's own width (`@container/row` on the row):
   * 7rem x 1.375rem stacked, 7.5rem x 2.25rem from 58rem of row (the wide layout).
   * `sm`: always the stacked plate (cards, the flight page). `lg`: always the wide plate.
   */
  size?: 'row' | 'sm' | 'lg';
  /** The first rows of a board load their marks at once; the rest when they near the window. */
  loading?: 'eager' | 'lazy';
  className?: string;
}

/**
 * The airline's mark on a white logo plate (round 14, spec 5.3, decision D-3): the airline's
 * own logo in full colour where Wikimedia Commons has a usable file, sized by `fitLogo` so a disc
 * and a long wordmark look equally heavy, or else the airline's short name set in the site font
 * (the "wordmark tile": Malaysia Airlines, Batik Air and Cathay Pacific, decision D-5). The plate
 * is white in every theme and on the midnight board, with a hairline on light surfaces only.
 *
 * Decorative (`aria-hidden`, `alt=""`): the airline's name is always in the surrounding text or
 * in the row link's name. The image is the URL Next.js gives the statically imported file
 * (`/_next/static/media/…svg`), with its intrinsic size so it reserves its box before it loads.
 *
 * Replaces round 13's `AirlineBadge` (a two-letter code on a hashed colour).
 *
 * @example <AirlineMark code={flight.airline.code} size="row" loading={index < 8 ? 'eager' : 'lazy'} />
 */
export function AirlineMark({ code, size = 'sm', loading = 'lazy', className }: AirlineMarkProps) {
  const mark = airlineMark(code);
  const image = mark.image;
  const small = image?.fit.boardStacked ?? null;
  const large = image?.fit.boardWide ?? null;
  // Which plate shows the picture: by box (a mark too thin for a box shows the name there).
  const pictureIn = size === 'row' ? { sm: small !== null, lg: large !== null } : size === 'sm' ? { sm: small !== null, lg: small !== null } : { sm: large !== null, lg: large !== null };
  const style = {
    '--mark-sm': `${(size === 'lg' ? large : small)?.width ?? 0}%`,
    '--mark-lg': `${(size === 'sm' ? small : large)?.width ?? 0}%`,
  } as CSSProperties;
  return (
    <span
      aria-hidden="true"
      data-airline-plate={mark.code}
      data-plate-kind={image && (pictureIn.sm || pictureIn.lg) ? 'logo' : 'name'}
      className={cn(
        'logo-plate inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[6px] border border-line select-none',
        // The hairline only where the surface around the plate is light (spec 5.3).
        'dark:border-transparent on-board:border-transparent on-media:border-transparent',
        size === 'lg'
          ? 'h-(--size-mark-board-lg-h) w-(--size-mark-board-lg-w)'
          : size === 'row'
            ? 'h-(--size-mark-board-h) w-(--size-mark-board-w) @min-[58rem]/row:h-(--size-mark-board-lg-h) @min-[58rem]/row:w-(--size-mark-board-lg-w)'
            : 'h-(--size-mark-board-h) w-(--size-mark-board-w)',
        className,
      )}
      style={style}
    >
      {image && (pictureIn.sm || pictureIn.lg) ? (
        // eslint-disable-next-line @next/next/no-img-element -- a static SVG mark: next/image would not optimise it (spec 8.2)
        <img
          src={image.src}
          alt=""
          width={image.width}
          height={image.height}
          decoding="async"
          loading={loading}
          draggable={false}
          className={cn(
            'block h-auto max-w-none',
            'w-(--mark-sm)',
            size === 'row' && '@min-[58rem]/row:w-(--mark-lg)',
            !pictureIn.sm && 'hidden',
            size === 'row' && (pictureIn.lg ? '@min-[58rem]/row:block' : '@min-[58rem]/row:hidden'),
          )}
        />
      ) : null}
      {!(pictureIn.sm && pictureIn.lg) ? (
        // The wordmark tile: the airline's short name (at most 100 px in Inter 12/600, so it fits
        // the 108 px text box of the stacked plate), dark on the white plate in every theme.
        <span
          data-plate-name=""
          className={cn(
            'type-data-xs block min-w-0 truncate px-0.5 text-center font-semibold tracking-normal text-board',
            pictureIn.sm && 'hidden',
            size === 'row' && (pictureIn.lg ? '@min-[58rem]/row:hidden' : pictureIn.sm ? '@min-[58rem]/row:block' : ''),
          )}
        >
          {mark.plateName}
        </span>
      ) : null}
    </span>
  );
}
