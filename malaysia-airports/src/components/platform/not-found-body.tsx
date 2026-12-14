import { getT } from '@/lib/i18n';
import type { Lang } from '@/content/types';
import { homeGridModel } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { localeHref } from '@/lib/locale';
import { Tile, TileGrid } from '@/components/common/tile-grid';
import { ShortSharedCache } from '@/components/platform/short-cache';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

/**
 * The localised "Page not found" body inside the site shell: `[lang]/not-found.tsx`, the catch-all
 * and `MissingPage` all render it, so the 404 reads the same however it was reached.
 * `ShortSharedCache` keeps 404 responses out of shared caches for more than a minute (security-12).
 *
 * Round 15 (spec 3.34, PG-33): it keeps its message and gains the search field and the home's
 * Explore grid (the nine tiles, network links), so a lost visitor sees every section at once.
 * Static, no script of its own: the search is a plain GET form to the search page.
 */
export function NotFoundBody({ lang }: { lang: Lang }) {
  const t = getT(lang);
  const tiles = homeGridModel({ t, nav: navData() });
  return (
    <Container className="pb-section">
      <ShortSharedCache />
      <div className="mt-6 max-w-[52rem] md:mt-12">
        <p className="type-title-md text-ink-2">404</p>
        <h1 className="type-display-lg mt-1 text-balance text-ink">{t('errors.notFoundTitle')}</h1>
        <p className="type-body mt-2 max-w-reading text-ink-2">{t('errors.notFoundBody')}</p>
        <form action={localeHref(lang, '/search')} method="get" role="search" aria-label={t('search.label')} className="home-field home-field-page mt-6">
          <label htmlFor="not-found-search" className="sr-only">
            {t('search.label')}
          </label>
          <Icon name="search" strokeWidth={1.75} className="home-field-icon" />
          <span className="home-field-box">
            <input id="not-found-search" name="q" type="search" autoComplete="off" enterKeyHint="search" placeholder={t('shellPages.search.placeholder')} className="home-field-input" />
          </span>
          <button type="submit" className="home-field-go" aria-label={t('platformPages.notFound.searchButton')}>
            <span className="home-field-go-text" aria-hidden="true">
              {t('platformPages.notFound.searchButton')}
            </span>
            <Icon name="arrow-right" size="sm" strokeWidth={2} />
          </button>
        </form>
      </div>
      <section aria-labelledby="not-found-explore" data-block="explore" className="mt-10">
        <h2 id="not-found-explore" className="sr-only">
          {t('siteNav.home.explore')}
        </h2>
        <TileGrid labelledBy="not-found-explore" className="tiles-reflow">
          {/* Each tile's name is its visible label itself (`name={tile.label}`, so no aria-label): Chromium
              keeps a Malay label's soft hyphens in the computed name and screen readers skip them, while an
              aria-label without them trips axe's label-content-name-mismatch (fix log, A8). */}
          {tiles.map((tile) => (
            <Tile key={tile.key} href={tile.href} icon={tile.icon} label={tile.label} name={tile.label} />
          ))}
        </TileGrid>
      </section>
    </Container>
  );
}
