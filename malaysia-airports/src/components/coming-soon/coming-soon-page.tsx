import type { Metadata } from 'next';
import { getT, toLang, type Lang } from '@/lib/i18n';
import type { TKey } from '@/lib/i18n/translate';
import { pageMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/cn';
import { AIRPORTS, getAirport } from '@/content';
import { airportName, MAIN_AIRPORTS } from '@/lib/nav/site-tree';
import type { SectionId } from '@/lib/nav/section-order';
import { SectionBlock, SectionHead, SectionMain } from '@/components/airport/section-frame';
import { MissingPage } from '@/components/common/missing-page';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { isAirportSection, sectionPath } from '@/components/shell/sections';
import { airportsOffering } from '@/components/shell/sections.server';
import { Icon } from '@/components/ui/icon';
import { SECTION_COPY_KEY, airportIntro, groupPhone, officialLinkFor, type PageSection } from './coming-soon-model';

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

/** "Ready at:" names at most this many airports; the rest are one "and N more" link to the section's picker. */
const READY_AT_MAX = 6;

/**
 * Round 15 (spec 3.11, PG-10; RT-7): the one coming-soon template, modelled on round 14's short
 * Kota Kinabalu map page. Under the airport's local nav (the layout): the h1 ("Shops and food at
 * Penang") and one sentence ("Not in this prototype yet."), one line "Ready at: KLIA ›" (each a
 * link; the main airports first), and "Where to check today": the official website ↗, the group
 * line and "Ask the concierge ›". `noindex, follow` (`comingSoonMetadata`), out of the sitemap and
 * linked from no navigation: it answers direct and legacy traffic.
 *
 * Gone: the photograph and its credit, "Not here yet", "What this page will show" (About this
 * prototype, "What production would need"), "Ready now for {airport}" (the Sections panel lists
 * it) and the three photo cards.
 */
export function ComingSoonPage({ lang, slug, section }: ComingSoonPageProps) {
  const t = getT(lang);
  const intro = airportIntro(slug, lang);
  if (!intro || !isAirportSection(section)) return null;
  const { airport } = intro;
  const offering = airportsOffering(section as SectionId);
  const ordered = [...offering].sort((a, b) => rank(a) - rank(b));
  const shown = ordered.slice(0, READY_AT_MAX);
  const more = ordered.length - shown.length;
  const official = officialLinkFor(slug);
  const phone = groupPhone(lang);

  return (
    <>
      <SectionHead title={comingSoonTitle(lang, slug, section)} line={t('comingSoonPages.r15.soon.line')} />
      <SectionMain>
        {shown.length > 0 ? (
          <p data-answer="" data-block="ready-at" className="soon-ready type-body text-ink">
            <span className="font-semibold">{t('comingSoonPages.r15.soon.readyAt')}</span>{' '}
            {shown.map((other, index) => (
              <span key={other}>
                {index > 0 ? ' · ' : null}
                <LocaleLink href={sectionPath(other, section)} className="link-action">
                  {airportName(other, lang)}
                  {index === shown.length - 1 && more === 0 ? <Icon name="chevron-right" size="xs" strokeWidth={2.25} /> : null}
                </LocaleLink>
              </span>
            ))}
            {more > 0 ? (
              <>
                {' · '}
                <LocaleLink href={`/${section}`} className="link-action">
                  {t('comingSoonPages.r15.soon.more', { count: more })}
                  <Icon name="chevron-right" size="xs" strokeWidth={2.25} />
                </LocaleLink>
              </>
            ) : null}
          </p>
        ) : null}

        <SectionBlock titleId="soon-check-title" title={t('comingSoonPages.r15.soon.checkTitle')} block="where-to-check" className="soon-check">
          <ul className="sec-list" data-where-to-check="">
            {official ? (
              <li>
                <ExternalLink href={official.href} variant="plain" className="soon-row">
                  <Icon name="globe" size="md" className="sec-rowlink-icon" />
                  <span className="soon-row-label">{official.airportPage ? t('comingSoonPages.check.officialAirport', { airport: airport.shortName }) : t('comingSoonPages.check.officialGroup')}</span>
                </ExternalLink>
              </li>
            ) : null}
            {phone ? (
              <li>
                <a href={phone.href} className="soon-row">
                  <Icon name="phone" size="md" className="sec-rowlink-icon" />
                  <span className="soon-row-label">{t('comingSoonPages.r15.soon.groupLine', { phone: phone.value })}</span>
                </a>
              </li>
            ) : null}
            <li>
              <LocaleLink href="/concierge" className="soon-row">
                <Icon name="messages-square" size="md" className="sec-rowlink-icon" />
                <span className="soon-row-label">{t('comingSoonPages.r15.soon.ask')}</span>
                <Icon name="chevron-right" strokeWidth={2} className="sec-rowlink-chev size-[1.125rem]" />
              </LocaleLink>
            </li>
          </ul>
        </SectionBlock>
      </SectionMain>
    </>
  );
}

/** The main airports first (KLIA, Penang, Kota Kinabalu, Kuching, Langkawi, Subang), then registry order. */
function rank(slug: string): number {
  const main = MAIN_AIRPORTS.indexOf(slug);
  return main >= 0 ? main : MAIN_AIRPORTS.length + AIRPORTS.findIndex((airport) => airport.slug === slug);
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
