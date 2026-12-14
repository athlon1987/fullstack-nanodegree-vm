'use client';

import { useAirportContext } from '@/lib/hooks';
import { useNavData } from '@/lib/nav/nav-data-context';
import { sectionLinkHref, type TileModel } from '@/lib/nav/site-tree';
import { Tile, TileGrid } from '@/components/common/tile-grid';

/**
 * Round 15 (spec 3.2 block 2, D-12, PG-T1; mockups `home-*.png`): the home's glance, nine equal
 * tiles in the site's display order (Flights, Terminal map, Facilities, Shops and food, Lounges,
 * Transport, Parking, Travel guides, Help), all on the first phone screen as a 3 x 3 grid, one row of
 * nine on desktop. The heading is always the visually hidden "Explore" (the airport button shows the
 * context; there is no "Change" link here).
 *
 * The server HTML carries the network links (`homeGridModel` without a selection: the national
 * pickers, Shops and food straight to the one airport that offers it). After hydration, with an
 * airport remembered, a tile for a section that airport offers points into it and any other keeps
 * its network link (the network rule, spec 2.2): the grid never changes size, never gains or loses
 * a tile, and never leads to an empty page.
 */
export function HomeExplore({ tiles, heading }: { tiles: readonly TileModel[]; heading: string }) {
  const nav = useNavData();
  const { selection } = useAirportContext();
  return (
    <section aria-labelledby="home-explore-title" data-block="explore" className="home-explore">
      <h2 id="home-explore-title" className="sr-only">
        {heading}
      </h2>
      <TileGrid labelledBy="home-explore-title" className="tiles-reflow">
        {/* Each tile's name is its visible label itself (`name={tile.label}`, so no aria-label): Chromium
            keeps a Malay label's soft hyphens in the computed name and screen readers skip them, while an
            aria-label without them trips axe's label-content-name-mismatch (fix log, A8). */}
        {tiles.map((tile) => (
          <Tile key={tile.key} href={tile.section && selection ? sectionLinkHref(tile.section, { nav, selection }) : tile.href} icon={tile.icon} label={tile.label} name={tile.label} />
        ))}
      </TileGrid>
    </section>
  );
}
