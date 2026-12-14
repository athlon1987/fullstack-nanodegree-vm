import Link from 'next/link';
import { getT } from '@/lib/i18n';
import { homeGridModel } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { MAHB_LOGO_TAB, MahbLogo } from '@/components/art/mahb-logo';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import { controlClasses } from '@/components/ui/field';
import { Icon } from '@/components/ui/icon';

/**
 * Body of the global 404 (`src/app/global-not-found.tsx`): the concept banner, the header with both
 * languages, the bilingual message, a search form that works without JavaScript, the home's nine
 * Explore tiles (spec 3.34), ways back in, and the footer's legal paragraph. Server Component with
 * no context providers (the root layout does not wrap this page), so its links are plain anchors.
 *
 * Round 15 (spec 3.34, HO-1, HO-T1): like every other page it carries the concept banner (its
 * exact words, English and then Bahasa Malaysia, each a link to About this prototype in its
 * language) and the footer's one `data-legal` paragraph with the trademark credit, in both
 * languages.
 */
export function NotFoundContent() {
  const en = getT('en');
  const ms = getT('ms');
  const tiles = homeGridModel({ t: en, nav: navData() });
  return (
    <>
      <div data-concept-banner="" className="on-media bg-midnight text-ink">
        <div className="mx-auto flex min-h-8 max-w-wide flex-wrap items-center gap-x-5 gap-y-0.5 px-4 py-1 md:px-6">
          <Link href="/en/about-this-prototype" className="type-body-sm inline-flex min-h-6 items-center gap-1 font-medium text-on-midnight underline decoration-transparent underline-offset-4 hover:decoration-current">
            {en('shell.prototypeMarker')}
            <Icon name="chevron-right" size="xs" strokeWidth={2} className="shrink-0" />
          </Link>
          <Link href="/ms/about-this-prototype" lang="ms" hrefLang="ms" className="type-body-sm inline-flex min-h-6 items-center gap-1 font-medium text-on-midnight underline decoration-transparent underline-offset-4 hover:decoration-current">
            {ms('shell.prototypeMarker')}
            <Icon name="chevron-right" size="xs" strokeWidth={2} className="shrink-0" />
          </Link>
        </div>
      </div>
      {/* Round 11 (client request 3): the site header's look, white in the light theme and
          midnight in the dark theme, with the full-colour logo on its white tab. */}
      <header className="border-b border-line bg-surface text-ink dark:border-[rgb(255_255_255/0.1)] dark:bg-midnight">
        <Container className="flex h-header items-center justify-between gap-4">
          <Link href="/en" aria-label={en('shell.homeLabel', { name: en('common.appName') })} data-logo-tab="" className={MAHB_LOGO_TAB}>
            <MahbLogo className="h-9 sm:h-11" />
          </Link>
          <nav aria-label={en('nav.languageLabel')} className="hidden items-center gap-1 sm:flex">
            <Link href="/en" hrefLang="en" className="type-body-sm link-action rounded-pill px-2 text-ink-2 hover:text-ink">
              {en('nav.switchToEnglish')}
            </Link>
            <Link href="/ms" hrefLang="ms" lang="ms" className="type-body-sm link-action rounded-pill px-2 text-ink-2 hover:text-ink">
              {ms('nav.switchToMalay')}
            </Link>
          </nav>
        </Container>
      </header>

      <main id="main" className="relative flex flex-1 flex-col justify-center overflow-hidden py-16 sm:py-24">
        <Container size="narrow" className="relative">
          <p className="type-data-xl text-ink-2">404</p>
          <h1 className="type-display-xl mt-3 text-ink">{en('errors.notFoundTitle')}</h1>
          <p lang="ms" className="type-display-sm mt-3 text-ink-2">
            {ms('errors.notFoundTitle')}
          </p>
          <div className="mt-8 grid gap-x-10 gap-y-4 md:grid-cols-2">
            <p className="type-body-lg text-ink-2">{en('platformPages.notFound.lead')}</p>
            <p lang="ms" className="type-body-lg text-ink-2">
              {ms('platformPages.notFound.lead')}
            </p>
          </div>

          <form action="/en/search" method="get" role="search" className="mt-10 max-w-reading">
            <label htmlFor="global-404-search" className="type-body-sm mb-1.5 block font-semibold text-ink">
              {en('platformPages.notFound.searchLabel')}{' '}
              <span lang="ms" className="font-normal text-ink-2">
                · {ms('platformPages.notFound.searchLabel')}
              </span>
            </label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
                <input
                  id="global-404-search"
                  name="q"
                  type="search"
                  autoComplete="off"
                  enterKeyHint="search"
                  placeholder={en('platformPages.notFound.searchPlaceholder')}
                  className={`${controlClasses} pl-10`}
                />
              </div>
              <Button type="submit">{en('platformPages.notFound.searchButton')}</Button>
            </div>
          </form>

          <section aria-labelledby="global-404-explore" data-block="explore" className="mt-10">
            <h2 id="global-404-explore" className="sr-only">
              {en('siteNav.home.explore')}
            </h2>
            <div className="tile-grid-box">
              <ul className="tile-grid" data-tile-grid="" data-desktop="3" data-lines="2" aria-labelledby="global-404-explore">
                {tiles.map((tile) => (
                  <li key={tile.key}>
                    <Link href={`/en${tile.href}`} className="tile">
                      <Icon name={tile.icon} strokeWidth={1.75} className="tile-icon size-(--tile-icon)" />
                      <span className="tile-name">
                        <span>{tile.label}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <ul className="mt-8 flex flex-wrap gap-3">
            <li>
              <Button asChild iconEnd="arrow-right">
                <Link href="/en">{en('platformPages.notFound.home')}</Link>
              </Button>
            </li>
            <li>
              <Button asChild variant="secondary" iconEnd="arrow-right">
                <Link href="/ms" hrefLang="ms" lang="ms">
                  {ms('platformPages.notFound.home')}
                </Link>
              </Button>
            </li>
            <li>
              <Button asChild variant="ghost" iconStart="tower-control">
                <Link href="/en/airports">{en('platformPages.notFound.airports')}</Link>
              </Button>
            </li>
            <li>
              <Button asChild variant="ghost" iconStart="circle-help">
                <Link href="/en/help">{en('platformPages.notFound.help')}</Link>
              </Button>
            </li>
          </ul>
        </Container>
      </main>

      <footer className="on-media bg-midnight text-ink">
        <Container className="py-5">
          {/* The footer's one legal paragraph (HO-1): the concept line and the trademark credits, as on every page, in both languages. */}
          <div data-legal="" className="type-caption flex max-w-[62rem] flex-col gap-2 text-ink-2">
            <p>
              {en('footer.disclaimer')} {en('footer.trademark')} {en('footer.logoTrademarks')}
            </p>
            <p lang="ms">
              {ms('footer.disclaimer')} {ms('footer.trademark')} {ms('footer.logoTrademarks')}
            </p>
          </div>
        </Container>
      </footer>
    </>
  );
}
