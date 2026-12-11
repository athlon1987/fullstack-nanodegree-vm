import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { BrandBox, MarkImage } from '@/lib/logos/marks';

export interface LogoPlateProps {
  /** The brand's mark (`brandMark`), when it has one. A mark that does not fit `box` gives the typographic plate. */
  mark?: MarkImage<BrandBox>;
  /** The box the mark is sized for (spec 8.4): `tile` in the directory and on lounge cards, `outletPage` on an outlet's page. */
  box: BrandBox;
  /** The brand or place name, set in type when there is no mark. Hidden from assistive technology: the real name is beside the plate. */
  name: string;
  /** `tile`: 17/600 type (the directory). `card`: 24/600 (a lounge card's plate, which is a full card wide on phones). */
  size?: 'tile' | 'card';
  /** Small content in the plate's top-left corner (the halal chip). Absolute, so it never changes the plate's size. */
  corner?: ReactNode;
  /** The same in the top-right corner (a provenance tag that differs from the list's default). */
  cornerEnd?: ReactNode;
  /**
   * Round 15 (owner: "each name shows twice"): a typographic plate that also covers the space of the
   * name line under it (`mt-3` and two `type-title-sm` lines), so a tile with no mark shows its name
   * once, large, and stays the same height as a tile with a mark. Needs an `@container` ancestor (the
   * tile): its width sets the 3:2 part. A plate with a mark ignores it.
   */
  tall?: boolean;
  className?: string;
}

/**
 * The 3:2 plate of a directory tile, a lounge card and an outlet page (round 14, spec 6.2, D-3,
 * D-5): a `surface` ground with a hairline and 20 px corners, and either
 *
 * - the brand's mark, centred and sized by `fitLogo` for the box (`width: {fit}%`, height from the
 *   file's ratio). Shop marks are one ink: the SVG as a CSS mask over the current text colour
 *   (`logo-ink`: CanvasText in forced colours, kept in print), so logo plates and typographic
 *   plates read as one family. Marks flagged `mono: false` (solid discs and squares) keep their
 *   colours. A one-ink mark with `hoverColour` cross-fades to its own colours when its tile is
 *   hovered or focused (240 ms, pointer devices, motion allowed only: spec 7.5 rule 4); the `<img>`
 *   doing it has `alt=""`.
 * - or the name in type (`clamp-3`, `text-wrap: balance`), no monogram and no category icon.
 *
 * No hooks and no browser APIs: Server Components (lounge cards) and Client Components (the
 * directory's tiles) both render it. The plate's hover classes follow `group/tile` on an ancestor.
 */
export function LogoPlate({ mark, box, name, size = 'tile', corner, cornerEnd, tall = false, className }: LogoPlateProps) {
  const fit = mark?.fit[box] ?? null;
  const stretched = tall && !(mark && fit);
  return (
    <div
      data-logo-plate={mark && fit ? 'mark' : 'type'}
      className={cn(
        'relative grid w-full place-items-center overflow-hidden rounded-xl border border-line bg-surface text-ink',
        stretched ? 'type-title-sm h-[calc(100cqi*2/3+0.75rem+2lh)]' : 'aspect-[3/2]',
        'forced-colors:border-[CanvasText]',
        className,
      )}
    >
      {mark && fit ? (
        mark.mono ? (
          <span aria-hidden="true" className="relative block" style={{ width: `${fit.width}%`, aspectRatio: `${mark.width} / ${mark.height}` }}>
            <span className="logo-ink absolute inset-0" style={{ '--logo-mask': `url(${mark.src})` } as CSSProperties} />
            {mark.hoverColour ? (
              // eslint-disable-next-line @next/next/no-img-element -- a static SVG (spec 8.2: never next/image for SVG)
              <img
                src={mark.src}
                alt=""
                width={mark.width}
                height={mark.height}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full opacity-0 transition-opacity duration-base ease-out forced-colors:hidden motion-ok:group-hover/tile:opacity-100 motion-ok:group-focus-within/tile:opacity-100"
              />
            ) : null}
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- a static SVG (spec 8.2: never next/image for SVG)
          <img src={mark.src} alt="" width={mark.width} height={mark.height} loading="lazy" decoding="async" className="block h-auto" style={{ width: `${fit.width}%` }} />
        )
      ) : (
        <span
          aria-hidden="true"
          data-clamp="listing"
          // Clamped to three lines (listing data; the full name is beside the plate) without reserving them: the name is centred in the plate.
          className={cn('line-clamp-3 text-center text-balance', size === 'card' ? 'type-display-sm px-6' : 'type-title-sm px-3')}
        >
          {name}
        </span>
      )}
      {corner ? <span className="absolute top-2 left-2 flex">{corner}</span> : null}
      {cornerEnd ? <span className="absolute top-2 right-2 flex">{cornerEnd}</span> : null}
    </div>
  );
}
