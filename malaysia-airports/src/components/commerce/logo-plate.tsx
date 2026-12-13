import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { BrandBox, PlateMark } from '@/lib/logos/marks';
import { wordmarkParts, type WordmarkStep } from '@/lib/logos/wordmark-parts';
import { LazyInk } from './lazy-ink';

export interface LogoPlateProps {
  /** The brand's mark (`brandMark`, or the directory view's `mark`), when it has one. A mark that does not fit `box` gives the typographic plate. */
  mark?: PlateMark;
  /** The box the mark is sized for (spec 8.4): `tile` in the directory and on lounge cards, `outletPage` on an outlet's page. */
  box: BrandBox;
  /**
   * The place's full name. Without a mark it is set as the plate's wordmark; a listing lot code at its
   * end ("Hard Rock Cafe (SAT-M-A16)") is set small under the wordmark or the mark, so two outlets of
   * one brand stay apart. Hidden from assistive technology: the link or heading around carries the name.
   */
  name: string;
  /**
   * The wordmark's size: `base` for almost every name, `small` (one step down) for the few that do not
   * fit three lines at the base size (`wordmarkStep`, computed on the server).
   */
  wordmark?: WordmarkStep;
  /**
   * `tile`: the directory's plate (the wordmark). `card`: the outlet page's 20rem plate (the wordmark
   * a step larger). `badge`: a lounge card's small plate (5 to 8rem) beside the card's heading, which
   * carries the full name: 14/600 type over at most three lines (polish X2: a fixed step of the
   * scale, never a share of the plate, so it is never under 12 px and grows with the text setting).
   */
  size?: 'tile' | 'card' | 'badge';
  /**
   * Polish X2: the plate's small line, when the directory says what tells this place apart
   * (`OutletView.note`: a lot code, a level and gate, an outlet's own words). Absent: the lot code
   * at the end of `name`, if any.
   */
  note?: string;
  /** Polish X2: a mark that is a bare symbol (`OutletView.markNamed`): `name` is also set, as the wordmark, under it. */
  named?: boolean;
  /** Small content in the plate's top-left corner (the halal chip). Absolute, so it never changes the plate's size. */
  corner?: ReactNode;
  /** The same in the top-right corner (a provenance tag that differs from the list's default). */
  cornerEnd?: ReactNode;
  className?: string;
}

/**
 * The 3:2 plate of a directory tile, a lounge card and an outlet page (round 14, spec 6.2, D-3,
 * D-5): a `surface` ground with a hairline and 20 px corners, and the place's identity, either
 *
 * - the brand's mark, centred and sized by `fitLogo` for the box (`width: {fit}%`, height from the
 *   file's ratio). Shop marks are one ink: the file (SVG or PNG) as a CSS alpha mask over the current
 *   text colour (`logo-ink`: CanvasText in forced colours, kept in print), so logo plates and
 *   typographic plates read as one family. Marks flagged `mono: false` (solid discs and squares) keep
 *   their colours. A one-ink mark with `hoverColour` cross-fades to its own colours when its tile is
 *   hovered or focused (240 ms, pointer devices, motion allowed only: spec 7.5 rule 4); the `<img>`
 *   doing it has `alt=""`. Not in the dark theme (polish F1): the plate is dark there, and black or
 *   navy marks (BOSS, Dior, Coach, WHSmith) vanished into it on hover.
 * - or the name set as a wordmark (round 14 polish F1): one size and weight for every name (600,
 *   tracking −0.02 em (`tracking-tight`), `text-wrap: balance`, at most three lines at default settings, never clipped
 *   or cut); `wordmark="small"` steps a very long name down one size. No monogram, no category icon.
 *   Polish X2 (T-T4, at most 8 type sizes a page): the size is a step of the type scale chosen by the
 *   plate's width (`@container/plate`, in rem, so the text setting still enlarges it), never a share
 *   of it: 17, 21 or 24 px in a tile (14, 17 or 19 for the long names) and 21, 24 or 28 px on the
 *   outlet page (19, 21 or 24). Each step starts where F1's share (12.3 % of the plate, 10.13 % for
 *   the long names) reaches it, so no name takes more lines than F1's rule allows. The small line
 *   (lot code, place, own words) is 12 px in a tile and 14 px on the outlet page.
 *
 * The plate is a size container (`@container/plate`) and never clips its content: at larger text
 * settings a long name may make it taller than 3:2 rather than be cut. In a directory tile a one-ink
 * mark's file is fetched only when the tile comes near the window (`LazyInk`, polish X2; a
 * `<noscript>` copy draws it without JavaScript); a colour mark is a lazy `<img>`.
 *
 * No hooks and no browser APIs: Server Components (lounge cards, the outlet page) and Client
 * Components (the directory's tiles) both render it. In a directory tile (`dir-tile`) the tile's
 * hover and focus show the colour mark (`data-mark-colour`) and deepen the plate's shadow.
 */
export function LogoPlate({ mark, box, name, wordmark = 'base', size = 'tile', note, named = false, corner, cornerEnd, className }: LogoPlateProps) {
  const fit = mark?.fit[box] ?? null;
  const { mark: text, code } = wordmarkParts(name);
  const card = size === 'card';
  const line = size === 'badge' ? undefined : (note ?? code);
  const word = (
    <span
      aria-hidden="true"
      data-wordmark={wordmark}
      className={cn(
        'block w-full text-center font-semibold tracking-tight text-balance',
        !card && 'px-[5.8cqi]',
        // Steps of the scale by the plate's width (see above): tile 17 / 21 / 24 px from 10.625 and
        // 12.1875rem (14 / 17 / 19 for the long names); outlet page 21 / 24 / 28 px from 16 and 19rem.
        card
          ? wordmark === 'small'
            ? 'text-lg @min-[16rem]/plate:text-[1.3125rem] @min-[19rem]/plate:text-[1.5rem]'
            : 'text-[1.3125rem] @min-[16rem]/plate:text-[1.5rem] @min-[19rem]/plate:text-[1.75rem]'
          : wordmark === 'small'
            ? 'text-sm @min-[10.625rem]/plate:text-base @min-[12.1875rem]/plate:text-lg'
            : 'text-base @min-[10.625rem]/plate:text-[1.3125rem] @min-[12.1875rem]/plate:text-[1.5rem]',
        // After the sizes: `cn` (tailwind-merge) drops a line height written before a font size, which
        // had left every wordmark at the body's 1.47 since polish F1 (polish X2).
        'leading-[1.12]',
        named && 'mt-[2.5cqi]',
      )}
      style={card ? { paddingInline: '6cqi' } : undefined}
    >
      {text}
    </span>
  );
  return (
    <div
      data-logo-plate={mark && fit ? 'mark' : 'type'}
      className={cn(
        '@container/plate relative flex aspect-[3/2] w-full flex-col items-center justify-center rounded-xl border border-line bg-surface text-ink',
        'forced-colors:border-[CanvasText]',
        className,
      )}
    >
      {mark && fit ? (
        mark.mono ? (
          <span aria-hidden="true" className="relative block" style={{ width: `${fit.width}%`, aspectRatio: `${mark.width} / ${mark.height}` }}>
            {size === 'tile' ? (
              <LazyInk src={mark.src} />
            ) : (
              <span data-logo-ink="" className="logo-ink absolute inset-0" style={{ '--logo-mask': `url(${mark.src})` } as CSSProperties} />
            )}
            {mark.hoverColour ? (
              // eslint-disable-next-line @next/next/no-img-element -- a static mark (spec 8.2: never next/image for these)
              <img
                src={mark.src}
                alt=""
                width={mark.width}
                height={mark.height}
                loading="lazy"
                decoding="async"
                data-mark-colour=""
                className="absolute inset-0 size-full opacity-0 transition-opacity duration-base ease-out forced-colors:hidden dark:hidden"
              />
            ) : null}
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- a static mark (spec 8.2: never next/image for these)
          <img src={mark.src} alt="" width={mark.width} height={mark.height} loading="lazy" decoding="async" className="block h-auto shrink-0" style={{ width: `${fit.width}%` }} />
        )
      ) : size === 'badge' ? (
        <span aria-hidden="true" data-clamp="listing" className="type-body-sm line-clamp-3 px-2 text-center font-semibold text-balance break-words">
          {name}
        </span>
      ) : (
        word
      )}
      {mark && fit && named ? word : null}
      {/* A space between the name and the line, so the plate's text reads "Little Malaysia SAT-P-A11a". */}
      {line ? ' ' : null}
      {line ? (
        <span
          aria-hidden="true"
          data-plate-code=""
          className={cn('block px-[5.8cqi] text-center font-medium text-ink-2', card ? 'type-body-sm' : 'type-caption mt-[2.5cqi]')}
          style={card ? { marginTop: '1.5cqi' } : undefined}
        >
          {line}
        </span>
      ) : null}
      {corner ? <span className="absolute top-2 left-2 flex">{corner}</span> : null}
      {cornerEnd ? <span className="absolute top-2 right-2 flex">{cornerEnd}</span> : null}
    </div>
  );
}
