import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { BrandBox, PlateMark } from '@/lib/logos/marks';
import { wordmarkParts, type WordmarkStep } from '@/lib/logos/wordmark-parts';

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
   * as a smaller share of a larger plate). `badge`: a lounge card's small plate (5 to 8rem) beside the
   * card's heading, which carries the full name: 17/600 type over at most three lines, as in round 14 B5.
   */
  size?: 'tile' | 'card' | 'badge';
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
 *   or cut), sized in container units of the plate so it wraps the same way at every tile width;
 *   `wordmark="small"` steps a very long name down one size. No monogram, no category icon.
 *
 * The plate is a size container (`@container/plate`) and never clips its content: at larger text
 * settings a long name may make it taller than 3:2 rather than be cut.
 *
 * No hooks and no browser APIs: Server Components (lounge cards, the outlet page) and Client
 * Components (the directory's tiles) both render it. In a directory tile (`dir-tile`) the tile's
 * hover and focus show the colour mark (`data-mark-colour`) and deepen the plate's shadow.
 */
export function LogoPlate({ mark, box, name, wordmark = 'base', size = 'tile', corner, cornerEnd, className }: LogoPlateProps) {
  const fit = mark?.fit[box] ?? null;
  const { mark: text, code } = wordmarkParts(name);
  const card = size === 'card';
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
            <span className="logo-ink absolute inset-0" style={{ '--logo-mask': `url(${mark.src})` } as CSSProperties} />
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
        <span aria-hidden="true" data-clamp="listing" className="type-title-sm line-clamp-3 px-3 text-center text-balance">
          {name}
        </span>
      ) : (
        <span
          aria-hidden="true"
          data-wordmark={wordmark}
          className={cn(
            'block w-full text-center leading-[1.12] font-semibold tracking-tight text-balance',
            // Base: 17 px on the narrowest tile plate (138 px), 12.3 % of the plate's width; small: 14 px.
            // Never below the scale's size (so the text setting still enlarges it), never above a cap.
            // The outlet page's one plate sets its sizes inline (no stylesheet rule for eight pages).
            !card && 'px-[5.8cqi]',
            !card && (wordmark === 'small' ? 'text-[length:clamp(0.875rem,10.13cqi,1.4375rem)]' : 'text-[length:clamp(1.0625rem,12.3cqi,1.75rem)]'),
          )}
          style={card ? { paddingInline: '6cqi', fontSize: wordmark === 'small' ? 'clamp(1.25rem, 7.25cqi, 1.875rem)' : 'clamp(1.5rem, 8.75cqi, 2.25rem)' } : undefined}
        >
          {text}
        </span>
      )}
      {/* A space between the name and the code, so the plate's text reads "Little Malaysia SAT-P-A11a". */}
      {code && size !== 'badge' ? ' ' : null}
      {code && size !== 'badge' ? (
        <span
          aria-hidden="true"
          data-plate-code=""
          className={cn('block font-medium text-ink-2', !card && 'mt-[2.5cqi] text-[length:clamp(0.75rem,7.25cqi,0.875rem)]')}
          style={card ? { marginTop: '1.5cqi', fontSize: 'clamp(0.875rem, 4.5cqi, 1rem)' } : undefined}
        >
          {code}
        </span>
      ) : null}
      {corner ? <span className="absolute top-2 left-2 flex">{corner}</span> : null}
      {cornerEnd ? <span className="absolute top-2 right-2 flex">{cornerEnd}</span> : null}
    </div>
  );
}
