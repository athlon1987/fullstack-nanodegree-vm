import { Children, type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon, type IconKey } from '@/components/ui/icon';
import { LocaleLink } from './locale-link';

/**
 * Round 15 (spec 3 "Tiles", 7.3; the mockups' tiles): a grid of equal tiles, each an icon over a
 * name, the whole tile one link. Used by the home's Explore grid, every airport hub, the Sections
 * panel, Help, Travel guides and the Company overview. Server- and client-safe (no hooks, no
 * dictionaries).
 *
 * Phones: 3 columns, tiles 88 px tall (106 px with `lines={3}`, the Help grid), 8 px apart.
 * Wider: the grid's own width decides (a container query, so a full-width Sections flyout and a
 * hub grid behave alike): with `desktop="row"` (default) half the tiles per row from 40rem and all
 * of them in one row from 64rem (at least 6 columns, so 2 tiles never stretch across a page, and a
 * short row stays left-aligned at the same cell size); with `desktop={3}` always 3 columns. Tiles
 * are 112 px tall from 48rem (104 px with `lines={3}`). Every tile of a grid has the same height;
 * at a larger text size a longer name grows the whole grid together and nothing is cut.
 *
 * @example
 *   <TileGrid label={t('siteNav.home.explore')}>
 *     {tiles.map((tile) => <Tile key={tile.key} href={tile.href} icon={tile.icon} label={tile.label} name={tile.name} />)}
 *   </TileGrid>
 */
export interface TileGridProps {
  /** `Tile` elements. */
  children: ReactNode;
  /** Wide screens: every tile in one row (`'row'`, the home and hubs) or always 3 columns (Help, Company overview). */
  desktop?: 'row' | 3;
  /** Lines reserved for a name: 2 (default) or 3 (the Help grid's longer topic names). */
  lines?: 2 | 3;
  /** Accessible name of the list, when no visible heading names it (`labelledBy` otherwise). */
  label?: string;
  labelledBy?: string;
  /** `data-block` name for the budget script (`explore`, `hub-grid`, `help-topics`, ...). */
  block?: string;
  className?: string;
}

/** Columns from 40rem with `desktop="row"`: 3 for up to 6 tiles, else half of them (8 -> 4, 9 -> 5). */
export function tileColumnsMedium(count: number): number {
  return count > 6 ? Math.ceil(count / 2) : 3;
}

/** Columns from 64rem with `desktop="row"`: one row of every tile, never fewer than 6 columns. */
export function tileColumnsRow(count: number): number {
  return Math.max(count, 6);
}

export function TileGrid({ children, desktop = 'row', lines = 2, label, labelledBy, block, className }: TileGridProps) {
  const count = Children.toArray(children).length;
  const style = desktop === 'row' ? ({ '--tile-cols-md': tileColumnsMedium(count), '--tile-count': tileColumnsRow(count) } as CSSProperties) : undefined;
  return (
    <div className={cn('tile-grid-box', className)} data-block={block}>
      <ul className="tile-grid" data-tile-grid="" data-desktop={desktop} data-lines={lines} style={style} aria-label={label} aria-labelledby={labelledBy}>
        {children}
      </ul>
    </div>
  );
}

/** Text without soft hyphens (U+00AD), for the accessible name and comparisons. */
const withoutSoftHyphens = (text: string): string => text.replace(/­/g, '');

export interface TileProps extends Omit<ComponentProps<typeof LocaleLink>, 'href' | 'children' | 'aria-current'> {
  /** A path without the locale (`/kul/flights`); `LocaleLink` adds it. */
  href: string;
  /** A registry icon name or a domain key (`plane-takeoff`, `lounge`). */
  icon: IconKey;
  /** The visible name; Malay tile words may carry soft hyphens (`nodeLabel(id, t, 'tile')`). */
  label: string;
  /** An accessible name, used only when its words differ from `label` (soft hyphens aside); the label otherwise. */
  name?: string;
  /** The page the tile leads to is the current page (`aria-current="page"`, 2 px ink underline). */
  current?: boolean;
}

/** One tile: icon over name, the whole tile one link. Render it inside `TileGrid`. */
export function Tile({ href, icon, label, name, current = false, className, ...rest }: TileProps) {
  // Round 15 (I1, the three streams' request): the name is the visible label itself. An `aria-label`
  // that only drops the soft hyphens failed axe's label-content-name-mismatch on every Malay grid,
  // and the name computation already skips U+00AD; an `aria-label` is set only for a name that
  // differs in its words.
  const accessible = name !== undefined && withoutSoftHyphens(name) !== withoutSoftHyphens(label) ? name : undefined;
  return (
    <li>
      <LocaleLink
        href={href}
        className={cn('tile', className)}
        aria-current={current ? 'page' : undefined}
        // AX-T10: the name equals the visible label.
        aria-label={accessible}
        {...rest}
      >
        <Icon name={icon} strokeWidth={1.75} className="tile-icon size-(--tile-icon)" />
        <span className="tile-name">
          <span>{label}</span>
        </span>
      </LocaleLink>
    </li>
  );
}
