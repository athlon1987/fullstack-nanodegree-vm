import type { Metadata } from 'next';
import { getT, toLang, type Lang } from '@/lib/i18n';
import type { TKey } from '@/lib/i18n/translate';
import { pageMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/cn';
import { Reveal, revealPhoto } from '@/lib/motion';
import { getAirport } from '@/content';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { MissingPage } from '@/components/common/missing-page';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { getSection, isAirportSection, sectionPath } from '@/components/shell/sections';
import { Container } from '@/components/ui/container';
import { HeroMedia } from '@/components/ui/hero-media';
import { Icon } from '@/components/ui/icon';
import { AirportVignette } from '@/components/art/airport-vignette';
import { Photo } from '@/components/ui/photo';
import { toMediaImage } from '@/components/ui/media';
import {
  ELSEWHERE_CARDS,
  SECTION_COPY_KEY,
  SECTION_POINTS,
  airportIntro,
  airportsReadyFor,
  comingSoonImage,
  elsewhereCardImage,
  gapsHrefFor,
  groupPhone,
  isOwnTerminalPhoto,
  isRegionalPhoto,
  officialLinkFor,
  promiseKey,
  readyItemsFor,
  stolLeadKey,
  type PageSection,
} from './coming-soon-model';

/*
 * Round 10 (client request 4): the coming-soon page of an airport section without content, at
 * its real URL (`/en/kch/parking`). One component for every section, airport and language, all
 * of it server-rendered (no client code of its own beyond the shared links), so each of the
 * ~270 prerendered pages per language stays as lean as the shell allows.
 *
 * Static-shell rules (docs/engineering/next16-notes.md): no clock, no random values, no page-level
 * Suspense; the `h1` is in the hero, in the first flush. Motion: the photograph settles from a
 * slight zoom on first paint and the promise tiles rise in, both only when motion is allowed
 * (`motion-ok`); the "Coming soon" dot breathes the same way.
 */

/** "Parking at Kuching" for a section and an airport. */
export function comingSoonTitle(lang: Lang, slug: string, section: PageSection): string {
  const intro = airportIntro(slug, lang);
  return getT(lang)(`comingSoonPages.titles.${SECTION_COPY_KEY[section]}` as TKey, { airport: intro?.airport.shortName ?? slug.toUpperCase() });
}

/**
 * Metadata of a coming-soon page: its own title and description, canonical and en/ms alternates
 * like every page, and `noindex, follow` (a promise, not content: kept out of search engines and
 * out of the sitemap, which lists sections from `airportSections`).
 */
export function comingSoonMetadata(rawLang: string, slug: string, section: PageSection): Metadata {
  const lang = toLang(rawLang);
  const t = getT(lang);
  const intro = airportIntro(slug, lang);
  const title = comingSoonTitle(lang, slug, section);
  return pageMetadata({
    lang,
    path: sectionPath(slug, section),
    title: t('comingSoonPages.metaTitle', { title }),
    description: t('comingSoonPages.metaDescription', { title, airport: intro?.airport.name ?? title }),
    noindex: true,
  });
}

/**
 * A small gold "Coming soon" mark with a breathing dot (motion only where allowed). Polish X3: in
 * sentence case with no letter-spacing, as every label since round 14 ("COMING SOON" was the
 * retired capitals-and-tracking kicker); the dictionary's words as written.
 */
export function ComingSoonBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn('type-caption inline-flex items-center gap-2 rounded-pill bg-gold px-3 py-1 font-semibold text-on-gold', className)}>
      <span aria-hidden="true" className="relative flex size-2">
        <span className="absolute inset-0 rounded-full bg-on-gold opacity-0 motion-ok:animate-pulse-ring" />
        <span className="relative size-2 rounded-full bg-on-gold" />
      </span>
      {label}
    </span>
  );
}

/**
 * Round 10 (motion): every `HeroMedia` photograph now settles on first paint (`hero-settle` in
 * globals.css, the site-wide motion system), so the coming-soon and hub heroes need no classes of
 * their own. Kept as an empty hook so a page can still add hero-only classes in one place.
 */
export const HERO_SETTLE = '';

/**
 * The hero's words hang from the top instead of standing on the bottom edge. A long page is
 * painted while its HTML is still being parsed (seen at 4x CPU): with the words anchored at the
 * bottom, the lines that arrive later pushed the title up (CLS 0.08 in one run of six); anchored at
 * the top, later lines only extend downwards. Polish 0: on phones the photograph is a clear band
 * above the words (`HeroMedia phoneBand`), and the words start on midnight just under it.
 */
export const HERO_TOP = 'justify-start md:[&>.on-media]:justify-start';

/**
 * Round 10 (motion): the tiles below the hero rise into place when their list scrolls into view.
 * Round 14 (spec 7.4): the list is a `Reveal stagger` (a fade and a 24 px rise on plain surfaces,
 * the rise only on midnight and photographs), never a time-based fade on load. Kept as a hook for
 * per-tile classes; the stagger comes from the list.
 */
export function riseClass(index: number): string {
  void index;
  return '';
}

export interface ComingSoonPageProps {
  lang: Lang;
  slug: string;
  section: PageSection;
}

/**
 * The page: a full-bleed photograph with the "Coming soon" mark, the title and one honest line;
 * then what the finished page will show, why it is not here yet, what is ready now at this
 * airport, where the same page is ready, and where to check today.
 */
export function ComingSoonPage({ lang, slug, section }: ComingSoonPageProps) {
  const t = getT(lang);
  const intro = airportIntro(slug, lang);
  if (!intro || !isAirportSection(section)) return null;
  const { airport, kind, place } = intro;
  const meta = getSection(section);
  const sectionLabel = t(meta.labelKey);
  const title = comingSoonTitle(lang, slug, section);
  const photo = comingSoonImage(slug, section);
  const illustrative = !isOwnTerminalPhoto(photo, slug);
  const stolport = airport.classification === 'stolport';
  const ready = readyItemsFor(slug, section);
  const elsewhere = airportsReadyFor(section, slug).slice(0, ELSEWHERE_CARDS);
  // Round 11 (page defects, item 5): with one or two pages ready (the overview, perhaps the board),
  // "Ready now" is a compact panel beside "Where this page is ready" from `lg` up, and a tinted
  // panel on a phone, instead of one wide white card in a band of its own.
  const compact = ready.length <= 2 && elsewhere.length > 0;
  const official = officialLinkFor(slug);
  const phone = groupPhone(lang);

  return (
    <>
      <HeroMedia
        as="header"
        image={toMediaImage(photo, lang, { credit: true })}
        preload
        scrim="left"
        size="medium"
        phoneBand
        data-coming-soon={section}
        className={cn('min-h-[30rem] md:min-h-[32rem]', HERO_SETTLE, HERO_TOP)}
        contentClassName="pt-6 md:pt-20"
      >
        <div data-page-breadcrumbs="" className="mb-6 max-md:hidden">
          <Breadcrumbs items={[{ label: airport.shortName, href: `/${airport.slug}` }, { label: sectionLabel }]} />
        </div>
        <ComingSoonBadge label={t('comingSoonPages.badge')} />
        {/* Round 14 (spec 2.5, 2.6): eyebrows are sentence case in the secondary ink, 8 px above
            their heading, with no gold dash before them. */}
        <p className="type-eyebrow mt-5 flex flex-wrap items-center gap-x-2 text-ink-2">
          <span>{kind}</span>
          {/* Polish 0: on phones the place takes its own line rather than leaving the dot dangling
              (as in the airport header). */}
          <span aria-hidden="true" className="max-sm:hidden">
            ·
          </span>
          <span className="max-sm:basis-full">{place}</span>
        </p>
        <h1 className="type-display-lg mt-2 text-balance text-ink">{title}</h1>
        <p className="type-lead mt-4 max-w-[36rem] text-ink-2">{t('comingSoonPages.lead', { airport: airport.shortName })}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a href="#ready-now" className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-gold px-5 font-semibold text-on-gold shadow-sm transition-colors duration-fast hover:bg-gold-hover">
            {t('comingSoonPages.jumpReady')}
            <Icon name="arrow-down" size="sm" strokeWidth={2} />
          </a>
          <a href="#where-to-check" className="link-action min-h-11">
            {t('comingSoonPages.jumpCheck')}
          </a>
        </div>
        {illustrative ? (
          <p className="type-caption mt-6 max-w-[36rem] text-ink-2">{t(isRegionalPhoto(photo) ? 'comingSoonPages.photoNoteRegional' : 'comingSoonPages.photoNote', { alt: photo.alt[lang] })}</p>
        ) : null}
      </HeroMedia>

      {/* Polish 0 (critique round 10): why the page is not here yet, folded into one line under the
          hero (the airport's own list of gaps one link away). */}
      <Container className="pt-6 sm:pt-8">
        <p className="type-body-sm flex max-w-[56rem] items-start gap-2.5 text-ink-2">
          <Icon name="info" size="sm" strokeWidth={1.75} className="mt-0.5 shrink-0 text-ink-3" />
          <span className="min-w-0">
            {t('comingSoonPages.why.line', { airport: airport.shortName })}{' '}
            <LocaleLink href={gapsHrefFor(slug)} className="link-action whitespace-normal">
              {t('comingSoonPages.why.link')}
            </LocaleLink>
          </span>
        </p>
      </Container>

      <Container className="flex flex-col gap-16 pt-8 pb-section sm:gap-20 sm:pt-10">
        {/* What the finished page will show. Polish 0 (critique round 10): numbered promises on
            midnight, with the section's line illustration, instead of four pale tiles; a STOLport
            gets two promises that fit it (and its own lead) instead of the four of a larger airport
            plus a dashed note. */}
        <section aria-labelledby="coming-soon-plan" className="surface-midnight on-media relative isolate overflow-clip rounded-3xl text-ink shadow-lg">
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_0%_100%,color-mix(in_srgb,var(--color-gold)_12%,transparent),transparent_70%)]" />
          {/* Polish 3 (critique round 10-3, issue 11): a STOLport's two promises sat in the right
              column with half of it empty; they now run under its lead and its own line drawing
              fills the right column, large. */}
          <div
            className={cn(
              'grid gap-x-12 gap-y-8 px-6 py-9 sm:px-10 sm:py-12',
              stolport ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]' : 'lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]',
            )}
          >
            <div className="relative min-w-0">
              <p className="type-eyebrow flex flex-wrap items-center gap-2.5 text-ink-2">
                {t('comingSoonPages.plan.kicker')}
                {stolport ? <span className="type-caption rounded-pill border border-[rgb(255_255_255/0.3)] px-2.5 py-0.5 tracking-normal text-ink normal-case">{t('comingSoonPages.plan.stolTitle')}</span> : null}
              </p>
              <h2 id="coming-soon-plan" className="type-display-md mt-2 text-balance">
                {t('comingSoonPages.plan.title')}
              </h2>
              <p className="type-body mt-3 max-w-[34rem] text-ink-2">{stolport ? t(stolLeadKey(slug, section) as TKey, { airport: airport.shortName }) : t('comingSoonPages.plan.lead')}</p>
              {/* Polish 1 (critique round 10): the airport's own line drawing (as on its directory and
                  Explore cards), not the section's interface icon enlarged to poster size. */}
              {stolport ? null : (
                <span aria-hidden="true" className="mt-8 block max-w-[24rem] max-lg:hidden">
                  <AirportVignette code={airport.code} terminal={airport.slug === 'kul' ? 'T1' : undefined} ground="sunken" className="bg-transparent text-on-midnight-dim opacity-55" />
                </span>
              )}
            </div>
            {/* Round 14: the promises rise in turn (on midnight: a rise, never a fade). */}
            <Reveal as="ol" stagger className={cn('grid min-w-0 gap-x-8 sm:grid-cols-2', stolport ? 'lg:col-start-1' : 'self-center')}>
              {(stolport ? (['a', 'b'] as const) : SECTION_POINTS[section].map((point) => point.id)).map((id, index) => (
                <li key={id} className="flex min-w-0 gap-4 border-t border-[rgb(255_255_255/0.16)] py-5 sm:py-6">
                  <span aria-hidden="true" className="type-data-lg w-10 shrink-0 text-ink-2">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    {/* Round 11: an island's or a remote airport's first transport promise is its own (`promiseKey`). */}
                    <h3 className="type-title-md text-ink">{t(`${promiseKey(slug, section, stolport, id)}.title` as TKey)}</h3>
                    <span className="type-body-sm mt-1 block text-ink-2">{t(`${promiseKey(slug, section, stolport, id)}.body` as TKey, { airport: airport.shortName })}</span>
                  </div>
                </li>
              ))}
            </Reveal>
            {/* Polish 3: on a STOLport the drawing takes the right column, large, beside the lead and
                its two promises (DOM order unchanged: lead, promises, drawing). */}
            {stolport ? (
              <span aria-hidden="true" className="block self-center max-lg:hidden lg:col-start-2 lg:row-span-2 lg:row-start-1">
                <AirportVignette code={airport.code} kind="stolport" ground="sunken" className="bg-transparent text-on-midnight-dim opacity-70" />
              </span>
            ) : null}
          </div>
        </section>

        <div className={compact ? 'grid gap-12 sm:gap-16 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start lg:gap-12' : 'contents'}>
        {/* Ready now at this airport. */}
        <section id="ready-now" aria-labelledby="coming-soon-ready" className={cn('scroll-mt-32', compact && 'rounded-3xl bg-page-subtle p-5 sm:p-8')}>
          <h2 id="coming-soon-ready" className="type-display-sm text-ink">
            {t('comingSoonPages.ready.title', { airport: airport.shortName })}
          </h2>
          <p className="type-body mt-2 text-ink-2">{t('comingSoonPages.ready.lead')}</p>
          {/* Polish 0 (critique round 10): a lone card (most smaller airports have only the overview)
              is one wide card across the row, not a third-width tile beside two holes. */}
          <Reveal as="ul" stagger className={cn('mt-6 grid gap-3', compact ? 'max-lg:sm:grid-cols-2' : [ready.length > 1 && 'sm:grid-cols-2', ready.length > 2 && ready.length !== 4 && 'lg:grid-cols-3'])}>
            {ready.map((item) => (
              <li
                key={item.id}
                className={cn(
                  'group/card relative flex min-w-0 items-start gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-[border-color,box-shadow,translate] duration-base hover:border-line-strong hover:shadow-md motion-ok:hover:-translate-y-0.5 has-[a:focus-visible]:focus-ring',
                  ready.length === 1 && !compact && 'sm:items-center sm:gap-6 sm:p-7',
                )}
              >
                <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold-ink', ready.length === 1 && !compact && 'sm:size-16 sm:rounded-2xl')}>
                  <Icon name={item.icon} size="md" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <LocaleLink href={item.href} className="type-title-sm text-ink outline-none after:absolute after:inset-0 after:rounded-[inherit]">
                    {t(item.labelKey as TKey)}
                  </LocaleLink>
                  <span className="type-body-sm mt-1 block text-ink-2">{t(item.bodyKey as TKey)}</span>
                  {item.demo ? <span className="type-caption mt-2 inline-flex rounded-pill border border-line-strong px-2 py-0.5 font-semibold text-ink-2">{t('comingSoonPages.ready.demo')}</span> : null}
                </span>
                <Icon name="arrow-right" size="sm" className="mt-1 shrink-0 text-ink-3 transition-transform duration-base motion-ok:group-hover/card:translate-x-0.5" />
              </li>
            ))}
          </Reveal>
        </section>

        {/* The same page where it is ready, nearest first, as photo cards. */}
        {elsewhere.length > 0 ? (
          <section aria-labelledby="coming-soon-elsewhere">
            <h2 id="coming-soon-elsewhere" className="type-display-sm text-ink">
              {t('comingSoonPages.elsewhere.title')}
            </h2>
            <p className="type-body mt-2 text-ink-2">{t('comingSoonPages.elsewhere.lead')}</p>
            {/* Polish 0: a lone card is one wide photograph across the row. */}
            <Reveal
              as="ul"
              stagger
              photo
              className={cn(
                'mt-6 grid gap-4',
                compact
                  ? elsewhere.length > 1 && 'sm:grid-cols-2 xl:grid-cols-3 sm:max-xl:[&>li:nth-child(3):last-child]:col-span-2'
                  : [elsewhere.length > 1 && 'sm:grid-cols-2 lg:grid-cols-3', elsewhere.length === 2 && 'lg:grid-cols-2'],
                compact && elsewhere.length === 2 && 'xl:grid-cols-2',
              )}
            >
              {elsewhere.map((other) => {
                const otherIntro = airportIntro(other.slug, lang);
                // Polish 2 (critique round 10-2, item 10): the network pages' card frames. Round 11: each
                // ready airport's photographs in turn across the coming-soon pages (`elsewhereCardImage`).
                const image = elsewhereCardImage(slug, section, other.slug);
                return (
                  <li
                    key={other.slug}
                    className={cn(
                      'group/card on-media relative isolate flex min-h-48 min-w-0 flex-col justify-end overflow-hidden rounded-3xl bg-midnight p-5 text-ink shadow-md has-[a:focus-visible]:focus-ring sm:min-h-56',
                      elsewhere.length === 1 && 'sm:min-h-64 sm:p-7 lg:min-h-72',
                    )}
                  >
                    {image ? (
                      <span aria-hidden="true" className="absolute inset-0 -z-10">
                        <Photo
                          image={toMediaImage(image, lang, { decorative: true })}
                          sizes={elsewhere.length === 1 ? (compact ? '(min-width: 64rem) 66vw, 100vw' : '100vw') : compact ? '(min-width: 80rem) 22vw, (min-width: 40rem) 50vw, 100vw' : '(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw'}
                          quality={60}
                          {...revealPhoto}
                          className="object-cover transition-[scale] duration-slower ease-out motion-ok:group-hover/card:scale-[1.04]"
                        />
                      </span>
                    ) : (
                      <>
                        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_100%_0%,color-mix(in_oklab,var(--color-gold)_24%,transparent),transparent_60%),linear-gradient(160deg,var(--color-midnight-2),var(--color-midnight))]" />
                        <span aria-hidden="true" className="absolute -top-3 -right-3 -z-10 text-gold-bright/25">
                          <Icon name={getSection(section).icon} strokeWidth={0.75} className="size-36" />
                        </span>
                      </>
                    )}
                    <div className={cn('scrim-behind -mx-5 -mb-5 rounded-b-[inherit] px-5 pt-5 pb-5 [--scrim-behind-fade:2rem]', elsewhere.length === 1 && 'sm:-mx-7 sm:-mb-7 sm:px-7 sm:pb-7')}>
                      <p className="type-eyebrow text-ink-2">{otherIntro?.kind}</p>
                      <h3 className="type-title-lg mt-1 text-ink">
                        <LocaleLink href={sectionPath(other.slug, section)} className="outline-none after:absolute after:inset-0 after:rounded-[inherit]">
                          {comingSoonReadyTitle(lang, other.slug, section)}
                        </LocaleLink>
                      </h3>
                      <span className="type-body-sm mt-3 inline-flex items-center gap-1.5 font-medium text-primary-ink">
                        {t('comingSoonPages.elsewhere.open')}
                        <Icon name="arrow-right" size="sm" strokeWidth={2} className="transition-transform duration-base motion-ok:group-hover/card:translate-x-1" />
                      </span>
                    </div>
                  </li>
                );
              })}
            </Reveal>
          </section>
        ) : null}
        </div>

        {/* Where to check today: the official site, the group line and the concierge. */}
        <section id="where-to-check" aria-labelledby="coming-soon-check" className="scroll-mt-32 rounded-3xl bg-page-subtle p-6 sm:p-10">
          <h2 id="coming-soon-check" className="type-display-sm text-ink">
            {t('comingSoonPages.check.title')}
          </h2>
          <p className="type-body mt-2 text-ink-2">{t('comingSoonPages.check.lead')}</p>
          <ul className="mt-6 grid gap-6 md:grid-cols-3">
            {official ? (
              <li className="flex min-w-0 flex-col gap-1">
                <Icon name="globe" size="md" strokeWidth={1.75} className="text-primary-ink" />
                <ExternalLink href={official.href} variant="action" className="type-title-sm mt-2 text-ink">
                  {official.airportPage ? t('comingSoonPages.check.officialAirport', { airport: airport.shortName }) : t('comingSoonPages.check.officialGroup')}
                </ExternalLink>
                {official.airportPage ? null : <span className="type-body-sm text-ink-2">{t('comingSoonPages.check.officialGroupNote')}</span>}
              </li>
            ) : null}
            {phone ? (
              <li className="flex min-w-0 flex-col gap-1">
                <Icon name="phone" size="md" strokeWidth={1.75} className="text-primary-ink" />
                <a href={phone.href} className="link-action type-title-sm mt-2">
                  {phone.value}
                </a>
                <span className="type-body-sm text-ink-2">{phone.label}</span>
              </li>
            ) : null}
            <li className="flex min-w-0 flex-col gap-1">
              <Icon name="messages-square" size="md" strokeWidth={1.75} className="text-primary-ink" />
              <LocaleLink href="/concierge" className="link-action type-title-sm mt-2">
                {t('comingSoonPages.check.ask')}
              </LocaleLink>
              <span className="type-body-sm text-ink-2">{t('comingSoonPages.check.askBody')}</span>
            </li>
          </ul>
        </section>
      </Container>
    </>
  );
}

/** The title of a ready section page, for the "where it is ready" cards ("Parking at KLIA"). */
function comingSoonReadyTitle(lang: Lang, slug: string, section: PageSection): string {
  return comingSoonTitle(lang, slug, section);
}

/** True when a section route should answer with the coming-soon page: a known airport (canonical slug) without its own page. */
export function isComingSoonRoute(slug: string, hasOwnPage: boolean): boolean {
  return !hasOwnPage && getAirport(slug)?.slug === slug;
}

/**
 * What a section route renders for an airport without its own page: the coming-soon page for a
 * known airport, the not-found page (404) for anything else.
 *
 * @example if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="parking" />;
 */
export function ComingSoonRoute({ lang, slug, section }: { lang: string; slug: string; section: PageSection }) {
  if (!isComingSoonRoute(slug, false)) return <MissingPage />;
  return <ComingSoonPage lang={toLang(lang)} slug={slug} section={section} />;
}
