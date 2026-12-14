import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { airlineMark } from '@/lib/logos/marks';

export interface AirlineMarkProps {
  /** IATA airline code: `MH`, `ak`. */
  code: string;
  /**
   * `row`: the board row's plate, which follows the row's own width: 7rem x 1.375rem stacked,
   * 7.5rem x 2.25rem from 58rem of row (the wide layout), by the row's `board-row` rules
   * (globals.css, polish F2), so it is only for `FlightRow`.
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
/** Where a part of a row's plate shows: `wide` or `stacked` only, or both (no attribute). */
function rowShow(stacked: boolean, wide: boolean): 'wide' | 'stacked' | undefined {
  if (stacked === wide) return undefined;
  return wide ? 'wide' : 'stacked';
}

export function AirlineMark({ code, size = 'sm', loading = 'lazy', className }: AirlineMarkProps) {
  const mark = airlineMark(code);
  const image = mark.image;
  const small = image?.fit.boardStacked ?? null;
  const large = image?.fit.boardWide ?? null;
  // Round 15 (B4, round-14 leftover): a round or square mark (a disc such as AirAsia's) can be no
  // taller than the phone plate's 22 px, so alone it read as a dot in a 112 px plate. On the stacked
  // plate it now sits beside the airline's short name, which fills the plate's width (the wide
  // plate is tall enough for the mark alone).
  const ratio = image ? image.width / image.height : 0;
  const round = ratio >= 0.8 && ratio <= 1.25;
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
        // No padding: the mark's width is a share of the plate's box, so it keeps round 14's 80 to 85 % height (F-T4).
        round && size !== 'lg' && 'gap-1.5',
        // The hairline only where the surface around the plate is light (spec 5.3).
        'dark:border-transparent on-board:border-transparent on-media:border-transparent',
        // A row's plate grows to the wide size with the row (`board-row` in globals.css).
        size === 'lg' ? 'h-(--size-mark-board-lg-h) w-(--size-mark-board-lg-w)' : 'h-(--size-mark-board-h) w-(--size-mark-board-w)',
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
          // In a row the wide layout may differ (`data-plate-show`: the picture only in the wide or
          // only in the stacked plate; `board-row` in globals.css).
          data-plate-show={size === 'row' ? rowShow(pictureIn.sm, pictureIn.lg) : undefined}
          className={cn('block h-auto max-w-none shrink-0 w-(--mark-sm)', !pictureIn.sm && 'hidden')}
        />
      ) : null}
      {image && round && pictureIn.sm && size !== 'lg' ? (
        <span data-plate-name="" data-plate-round="" data-plate-show={size === 'row' ? 'stacked' : undefined} className="type-data-xs block min-w-0 truncate font-semibold tracking-normal text-board">
          {mark.plateName}
        </span>
      ) : null}
      {!(pictureIn.sm && pictureIn.lg) ? (
        // The wordmark tile: the airline's short name (at most 100 px in Inter 12/600, so it fits
        // the 108 px text box of the stacked plate), dark on the white plate in every theme.
        <span
          data-plate-name=""
          data-plate-show={size === 'row' ? rowShow(!pictureIn.sm, !pictureIn.lg) : undefined}
          className={cn('type-data-xs block min-w-0 truncate px-0.5 text-center font-semibold tracking-normal text-board', pictureIn.sm && 'hidden')}
        >
          {mark.plateName}
        </span>
      ) : null}
    </span>
  );
}
