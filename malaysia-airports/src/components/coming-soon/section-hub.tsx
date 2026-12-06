import type { Metadata } from 'next';
import { AIRPORTS, type Airport, type Lang } from '@/content';
import { IMAGES, type ImageId } from '@/content/images';
import { heroMotionFor } from '@/content/videos';
import { getT, toLang } from '@/lib/i18n';
import type { PluralKey, TKey } from '@/lib/i18n/translate';
import { pageMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/cn';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { LocaleLink } from '@/components/common/locale-link';
import { AirportSwitcherButton } from '@/components/shell/airport-switcher';
import { getSection, sectionPath } from '@/components/shell/sections';
import { airportSections } from '@/components/shell/sections.server';
import { Callout } from '@/components/ui/callout';
import { Container } from '@/components/ui/container';
import { HeroMedia } from '@/components/ui/hero-media';
import { Icon } from '@/components/ui/icon';
import { Photo } from '@/components/ui/photo';
import { toMediaImage, videoPosterImage } from '@/components/ui/media';
import { MapMarker, MapSoonKey, NetworkMap } from '@/components/airport/network-map';
import { NetworkMapBackdrop } from '@/components/airport/network-map-backdrop';
import { HERO_SETTLE, HERO_TOP, riseClass } from './coming-soon-page';
import { airportIntro, cardImageFor, heroImageFor, type PageSection } from './coming-soon-model';

/*
 * Round 10 (client request 4): the network page of a section (`/en/parking`, `/en/flights`...).
 * The header and the phone bar lead here when no airport is chosen, instead of the bare airport
 * chooser. It says what the section is, offers the airport picker (which continues to that
 * section), shows the airports where it is ready as photo cards (the others in a compact list),
 * and lists every other airport with a "Coming soon" mark that opens its coming-soon page.
 *
 * Server-rendered and static (no clock, no random values, no page-level Suspense); the only
 * client code is the shared airport picker the header already ships.
 */

export type HubId = 'flights' | 'facilities' | 'map' | 'lounges' | 'shop-dine' | 'transport' | 'parking';

interface HubConfig {
  /** The sections the page covers, the first being the one the picker continues to. */
  sections: readonly PageSection[];
  /** The key under `comingSoonPages.hub`. */
  copy: 'flights' | 'facilities' | 'map' | 'lounges' | 'shopDine' | 'transport' | 'parking';
  /** The hero photograph (illustrative, credited). */
  image: ImageId;
}

export const HUBS: Readonly<Record<HubId, HubConfig>> = {
  // Polish 0 (critique round 10): brighter, more fitting heroes for flights (aircraft by day at the
  // terminal), maps (the airport from above) and parking (the car parks in the foreground).
  flights: { sections: ['flights'], copy: 'flights', image: 'aircraft-terminal-1' },
  facilities: { sections: ['facilities', 'map', 'lounges', 'transit'], copy: 'facilities', image: 'klia-t1-roof' },
  map: { sections: ['map'], copy: 'map', image: 'klia-tower' },
  lounges: { sections: ['lounges'], copy: 'lounges', image: 'klia-t1-canopy' },
  'shop-dine': { sections: ['shop-dine'], copy: 'shopDine', image: 'nasi-lemak' },
  // Polish 1 (critique round 10): KLIA Terminal 1 by day across the airfield and the hills, the
  // journey's end (was the KLIA Ekspres in a dark depot, which read as maintenance). The library
  // has no daylight photograph of the train on its track; the KLIA transport page keeps the train.
  transport: { sections: ['transport', 'parking'], copy: 'transport', image: 'klia-t1-airfield' },
  parking: { sections: ['parking'], copy: 'parking', image: 'klia-t1-aerial' },
};


/** The hub's path (`/parking`). */
export function hubHref(hub: HubId): string {
  return `/${hub}`;
}

/** The airports of a hub: those with at least one of its sections (in network order), and the rest. */
export function hubAirports(hub: HubId): { ready: { airport: Airport; sections: PageSection[] }[]; soon: Airport[] } {
  const ready: { airport: Airport; sections: PageSection[] }[] = [];
  const soon: Airport[] = [];
  for (const airport of AIRPORTS) {
    const has = airportSections(airport.slug);
    const sections = HUBS[hub].sections.filter((section) => has.includes(section));
    if (sections.length > 0) ready.push({ airport, sections });
    else soon.push(airport);
  }
  return { ready, soon };
}

export function hubMetadata(rawLang: string, hub: HubId): Metadata {
  const lang = toLang(rawLang);
  const t = getT(lang);
  const copy = HUBS[hub].copy;
  return pageMetadata({
    lang,
    path: hubHref(hub),
    title: t(`comingSoonPages.hub.${copy}.title` as TKey),
    description: t(`comingSoonPages.hub.${copy}.metaDescription` as TKey),
  });
}

/** Column spans on wide screens so that the photo cards always fill whole rows of three. */
function wideSpans(count: number): number[] {
  if (count === 1) return [3];
  if (count === 2) return [2, 1];
  if (count === 4) return [2, 1, 1, 2];
  if (count % 3 === 2) return [2, ...Array.from({ length: count - 1 }, () => 1)];
  return Array.from({ length: count }, () => 1);
}

const SPAN_CLASS: Record<number, string> = { 1: '', 2: 'lg:col-span-2', 3: 'lg:col-span-3' };

export function SectionHub({ lang, hub }: { lang: Lang; hub: HubId }) {
  const t = getT(lang);
  const config = HUBS[hub];
  const copy = config.copy;
  const primary = config.sections[0];
  const title = t(`comingSoonPages.hub.${copy}.title` as TKey);
  const photo = IMAGES[config.image];
  // Round 11 (client request 2): every network page's hero moves; Flights plays a licensed clip
  // over its poster, the others drift their photograph (`HERO_MOTION` in src/content/videos.ts).
  const motion = heroMotionFor(`hub:${hub}`);
  const video = motion?.video;
  const { ready, soon } = hubAirports(hub);
  // Photo cards for the ready airports the library has a photograph of (never another airport's);
  // the other ready airports in a compact list under them.
  const featured = ready.filter((entry) => heroImageFor(entry.airport.slug));
  const also = ready.filter((entry) => !heroImageFor(entry.airport.slug));
  // Polish 3 (critique round 10-3, issue 14): a phone shows three photo cards (five made about
  // 3,000 px of cards on /flights before the map); the others join the compact list there.
  const PHONE_CARDS = 3;
  const phoneOnly = featured.slice(PHONE_CARDS).map((entry) => ({ ...entry, phoneOnly: true }));
  const compactList = [...phoneOnly, ...also.map((entry) => ({ ...entry, phoneOnly: false }))];
  const spans = wideSpans(featured.length);
  const regions = [
    { id: 'peninsular', label: t('comingSoonPages.hub.regions.peninsular'), airports: soon.filter((airport) => airport.region === 'peninsular') },
    { id: 'borneo', label: t('comingSoonPages.hub.regions.borneo'), airports: soon.filter((airport) => airport.region !== 'peninsular') },
  ].filter((region) => region.airports.length > 0);
  const sectionLabel = (section: PageSection) => t(getSection(section).labelKey);

  return (
    <>
      <HeroMedia
        as="header"
        image={video ? videoPosterImage(video, lang, { credit: true }) : toMediaImage(photo, lang, { credit: true })}
        motion={motion}
        preload
        scrim="left"
        size="medium"
        phoneBand
        data-section-hub={hub}
        className={cn('min-h-[32rem] md:min-h-[34rem]', HERO_SETTLE, HERO_TOP)}
        contentClassName="pt-6 md:pt-20"
      >
        <div data-page-breadcrumbs="" className="mb-6 max-md:hidden">
          <Breadcrumbs items={[{ label: title }]} />
        </div>
        <p className="type-caption flex items-center gap-3 font-semibold tracking-[0.14em] text-ink-2 uppercase">
          <span aria-hidden="true" className="h-px w-8 bg-gold-bright" />
          {t('comingSoonPages.hub.kicker')}
        </p>
        <h1 className="type-display-lg mt-3 text-balance text-ink">{title}</h1>
        <p className="type-lead mt-4 max-w-[36rem] text-ink-2">{t(`comingSoonPages.hub.${copy}.lead` as TKey)}</p>
        <div className="mt-7 max-w-sm">
          <p className="type-title-sm text-ink">{t('comingSoonPages.hub.pickerTitle')}</p>
          <AirportSwitcherButton variant="desk" then={primary} className="mt-2 shadow-md" />
          <p className="type-caption mt-2 text-ink-2">{t('comingSoonPages.hub.pickerLead')}</p>
        </div>
        <p className="type-caption mt-6 max-w-[36rem] text-ink-2">
          {video ? t('heroMotion.videoNote', { alt: video.alt[lang] }) : t('comingSoonPages.photoNote', { alt: photo.alt[lang] })}
        </p>
      </HeroMedia>

      <Container className="flex flex-col gap-16 pt-12 pb-section sm:gap-20 sm:pt-16">
        {hub === 'flights' ? <Callout className="max-w-reading">{t('comingSoonPages.hub.demoNote')}</Callout> : null}

        {/* Ready now: photo cards, then the compact list. */}
        {ready.length > 0 ? (
          <section aria-labelledby="hub-ready">
            <p className="type-eyebrow flex items-center gap-2.5 text-gold-ink">
              <span aria-hidden="true" className="h-px w-7 bg-gold" />
              {t('comingSoonPages.hub.readyTitle')}
            </p>
            <h2 id="hub-ready" className="type-display-sm mt-3 text-ink">
              {t.count('comingSoonPages.hub.readyLead' as PluralKey, ready.length)}
            </h2>
            {featured.length > 0 ? (
              <ul className="reveal-group mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map(({ airport, sections }, index) => {
                  const intro = airportIntro(airport.slug, lang);
                  const image = cardImageFor(airport.slug, sections[0])!;
                  const wide = spans[index] > 1;
                  return (
                    <li
                      key={airport.slug}
                      className={cn(
                        'group/card on-media relative isolate flex min-h-64 min-w-0 flex-col justify-end overflow-hidden rounded-3xl bg-midnight p-5 text-ink shadow-md has-[a[data-card-main]:focus-visible]:focus-ring sm:p-6 lg:min-h-72',
                        SPAN_CLASS[spans[index]],
                        featured.length % 2 === 1 && index === 0 && 'sm:max-lg:col-span-2',
                        riseClass(index),
                        index >= PHONE_CARDS && 'max-sm:hidden',
                      )}
                    >
                      <span aria-hidden="true" className="absolute inset-0 -z-10">
                        <Photo
                          image={toMediaImage(image, lang, { decorative: true })}
                          sizes={wide ? '(min-width: 64rem) 66vw, 100vw' : '(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw'}
                          quality={60}
                          className="reveal-photo object-cover transition-[scale] duration-slower ease-out motion-ok:group-hover/card:scale-[1.04]"
                        />
                      </span>
                      {/* Polish 1: the scrim stays behind the words (it covered most of the card). */}
                      <div className="scrim-behind -mx-5 -mb-5 rounded-b-[inherit] px-5 pt-5 pb-5 [--scrim-behind-fade:2rem] sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6">
                        {/* Polish 0: the code as a chip, not after a dot that dangled when it wrapped. */}
                        <p className="type-caption flex flex-wrap items-center gap-2 font-semibold tracking-[0.12em] text-ink-2 uppercase">
                          <span>{intro?.kind}</span>
                          <span className="rounded-sm bg-[rgb(255_255_255/0.14)] px-1.5 font-mono tracking-[0.06em] text-ink">{airport.code}</span>
                        </p>
                        <h3 className="type-title-lg mt-1 text-ink">
                          <LocaleLink href={sectionPath(airport.slug, sections[0])} data-card-main="" className="outline-none after:absolute after:inset-0 after:rounded-[inherit]">
                            {intro?.airport.shortName ?? airport.shortName}
                            {config.sections.length > 1 ? <span className="sr-only">: {sectionLabel(sections[0])}</span> : null}
                          </LocaleLink>
                        </h3>
                        {config.sections.length > 1 ? (
                          <ul className="mt-3 flex flex-wrap gap-2" aria-label={t('comingSoonPages.hub.readyTitle')}>
                            {sections.map((section) => (
                              <li key={section}>
                                <LocaleLink
                                  href={sectionPath(airport.slug, section)}
                                  className="type-body-sm relative z-10 inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-[rgb(255_255_255/0.14)] px-3.5 font-semibold text-ink ring-1 ring-[rgb(255_255_255/0.28)] backdrop-blur-sm transition-colors duration-fast hover:bg-[rgb(255_255_255/0.24)]"
                                >
                                  {sectionLabel(section)}
                                  <Icon name="arrow-right" size="sm" strokeWidth={2} />
                                </LocaleLink>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span aria-hidden="true" className="type-body-sm mt-3 inline-flex items-center gap-1.5 font-semibold text-gold-bright">
                            {t('comingSoonPages.elsewhere.open')}
                            <Icon name="arrow-right" size="sm" strokeWidth={2} className="transition-transform duration-base motion-ok:group-hover/card:translate-x-1" />
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {compactList.length > 0 ? (
              <>
                <h3 className={cn('type-title-md mt-10 text-ink', also.length === 0 && 'sm:hidden')}>{featured.length > 0 ? t('comingSoonPages.hub.readyAlso') : t('comingSoonPages.hub.readyTitle')}</h3>
                {/* Polish 3 (critique round 10-3, issue 14): two columns on a phone, so the rest of the
                    ready airports take half the height and the map band comes sooner. Review six:
                    at most two (four from 1024 px), each at least a width in rem, so larger text
                    (the site's 125 %, a 200 % device setting) gives fewer, wider columns instead of
                    names split mid-word ("Tereng/ganu", one letter per line at 200 %); in a card
                    still too narrow for the name beside its code, the name takes its own line. */}
                <ul
                  className={cn(
                    'reveal-group mt-4 grid gap-(--hub-gap) [--hub-gap:0.5rem] [--hub-max:2] [--hub-min:9.75rem] sm:[--hub-gap:0.75rem] sm:[--hub-min:14rem] lg:[--hub-max:4]',
                    'grid-cols-[repeat(auto-fill,minmax(min(100%,max(var(--hub-min),(100%_-_(var(--hub-max)_-_1)_*_var(--hub-gap))_/_var(--hub-max))),1fr))]',
                    also.length === 0 && 'sm:hidden',
                  )}
                >
                  {compactList.map(({ airport, sections, phoneOnly: onPhoneOnly }) => {
                    const intro = airportIntro(airport.slug, lang);
                    return (
                      <li
                        key={airport.slug}
                        className={cn(
                          'group/card relative flex min-w-0 flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface px-2.5 py-3 shadow-xs transition-[border-color,box-shadow] duration-base hover:border-line-strong hover:shadow-md has-[a:focus-visible]:focus-ring sm:gap-3 sm:p-4',
                          onPhoneOnly && 'sm:hidden',
                        )}
                      >
                        <span className="type-caption flex size-9 shrink-0 items-center justify-center rounded-xl bg-gold-soft font-semibold tracking-[0.06em] text-gold-ink sm:size-11">{airport.code}</span>
                        <span className="min-w-0 grow basis-[5.75rem]">
                          <LocaleLink href={sectionPath(airport.slug, sections[0])} className="type-title-sm block text-ink outline-none after:absolute after:inset-0 after:rounded-[inherit]">
                            {intro?.airport.shortName ?? airport.shortName}
                          </LocaleLink>
                          <span className="type-caption block text-ink-2">{config.sections.length > 1 ? sections.map(sectionLabel).join(' · ') : intro?.kind}</span>
                        </span>
                        <Icon name="arrow-right" size="sm" className="shrink-0 text-ink-3 transition-transform duration-base max-sm:hidden motion-ok:group-hover/card:translate-x-0.5" />
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}
          </section>
        ) : null}

        {/* Coming soon. Polish 0 (critique round 10): the network map leads, the airports where the
            section is ready drawn at full strength and the rest dimmed, with the others as compact
            chips by region (each opens its coming-soon page) instead of a wall of tiles that each
            said "Coming soon". */}
        {soon.length > 0 ? (
          <section
            aria-labelledby="hub-soon"
            data-hub-band=""
            className="reveal-scope surface-midnight on-media relative isolate overflow-clip rounded-3xl text-ink shadow-lg"
          >
            {/* Polish 1 (critique round 10): pointing at or focusing an airport's chip lights its
                marker on the map (CSS :has(), no script). One rule per airport on this page.
                Polish 2 (critique round 10-2, item 5): lit is also a gold ring, a larger mark and
                the airport's code (`--nm-lit`, `.network-marker` in globals.css). */}
            <style>{soon.map((airport) => `[data-hub-band]:has([data-chip="${airport.slug}"]:is(:hover,:focus-visible)) .network-marker[data-slug="${airport.slug}"]`).join(',') + '{--nm-lit:1}'}</style>
            <span aria-hidden="true" className="reveal-rule rule-gold absolute inset-x-8 top-0" />
            <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(55%_70%_at_100%_0%,color-mix(in_srgb,var(--color-gold)_14%,transparent),transparent_70%)]" />
            <div className="px-6 py-9 sm:px-10 sm:py-11">
              {/* Polish 1: the map runs across the whole band, above the chips, with the heading
                  split into a short heading and a lead line (four display lines in Malay before). */}
              <div className="flex flex-col gap-x-10 gap-y-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0 max-w-[40rem]">
                  <p className="type-eyebrow flex items-center gap-2.5 text-gold-bright">
                    <span aria-hidden="true" className="h-px w-7 bg-gold-bright" />
                    {t('comingSoonPages.hub.mapTitle')}
                  </p>
                  <h2 id="hub-soon" className="type-display-sm mt-3 text-balance">
                    {t.count('comingSoonPages.hub.soonHeading' as PluralKey, soon.length)}
                  </h2>
                  <p className="type-body mt-2 text-ink-2">
                    {t('comingSoonPages.hub.soonSub')}
                    {/* Only where there is a pointer to point with. */}
                    <span className="hidden [@media(hover:hover)]:inline"> {t('comingSoonPages.hub.mapHint')}</span>
                  </p>
                </div>
                {/* Round 11 (critique round 10-4, issue 6): the key says how "not ready" is drawn,
                    a dashed outline, not a faded mark. */}
                <ul className="type-caption flex shrink-0 flex-wrap gap-x-6 gap-y-2 text-ink-2">
                  <li className="inline-flex items-center gap-2">
                    <MapMarker kind="international" />
                    {t('comingSoonPages.hub.mapKeyReady')}
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <MapSoonKey />
                    {t('comingSoonPages.hub.mapKeySoon')}
                  </li>
                </ul>
              </div>
              {/* Round 11 (docs/qa/fixes/round11.md, "Map and network pages"; critique round 10-4,
                  issue 1): the map runs across the whole band at the airports directory's size
                  (Borneo 690 px wide from 1280 px), with every code that has room, and the chips
                  sit right under it, each region under its own panel (the panel titles name them
                  from `sm`), so the map and the chip a reader points at or focuses share one
                  screen from 1280 to 1920 px and nothing under the map is empty. On a phone the
                  map comes first, then the chips under their region headings. */}
              <figure className="mt-8 min-w-0">
                <NetworkMap
                  titles={{ peninsular: t('airportsPage.map.peninsular'), borneo: t('airportsPage.map.borneo') }}
                  alt={t('comingSoonPages.hub.mapAlt')}
                  highlight={new Set(ready.map((entry) => entry.airport.slug))}
                  dim="soon"
                  backdrops={{ peninsular: <NetworkMapBackdrop panel="peninsular" />, borneo: <NetworkMapBackdrop panel="borneo" /> }}
                  lang={lang}
                  className="gap-x-6"
                />
                <div className="mt-8 grid gap-x-6 gap-y-7 border-t border-line-strong pt-7 sm:mt-5 sm:grid-cols-[minmax(0,0.533fr)_minmax(0,1fr)] sm:border-t-0 sm:pt-0">
                  {regions.map((region) => (
                    <div key={region.id} className={cn('min-w-0', region.id === 'borneo' && 'sm:col-start-2')}>
                      <h3 className="type-title-sm text-ink sm:sr-only">{region.label}</h3>
                      <ul className="mt-3 flex flex-wrap gap-2 sm:mt-0 lg:gap-1.5">
                        {region.airports.map((airport) => {
                          const intro = airportIntro(airport.slug, lang);
                          return (
                            <li key={airport.slug}>
                              <LocaleLink
                                href={sectionPath(airport.slug, primary)}
                                data-chip={airport.slug}
                                className="type-body-sm inline-flex min-h-10 items-center gap-2 rounded-pill border border-dashed border-[rgb(255_255_255/0.34)] px-3.5 font-semibold text-ink transition-colors duration-fast hover:border-ink hover:bg-[rgb(255_255_255/0.1)] lg:min-h-9 lg:px-3"
                              >
                                <span className="font-mono text-xs tracking-[0.06em] text-gold-bright">{airport.code}</span>
                                {intro?.airport.shortName ?? airport.shortName}
                                <span className="sr-only">, {t('comingSoonPages.badge')}</span>
                              </LocaleLink>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
                <figcaption className="type-caption mt-7 text-ink-2">{t('airportsPage.map.captionSources')}</figcaption>
              </figure>
            </div>
          </section>
        ) : null}

        {/* Why some airports are coming soon. */}
        <section aria-labelledby="hub-why" className="grid gap-x-10 gap-y-3 border-t border-line pt-8 lg:grid-cols-[minmax(0,17.5rem)_minmax(0,1fr)]">
          <h2 id="hub-why" className="type-title-md text-ink">
            {t('comingSoonPages.hub.whyTitle')}
          </h2>
          <div className="min-w-0 max-w-reading">
            <p className="type-body text-ink-2">{t('comingSoonPages.hub.whyBody')}</p>
            <LocaleLink href="/about-this-prototype" className="link-action type-body-sm mt-2 text-ink">
              {t('comingSoonPages.hub.whyLink')}
              <Icon name="arrow-right" size="sm" strokeWidth={1.75} />
            </LocaleLink>
          </div>
        </section>
      </Container>
    </>
  );
}
