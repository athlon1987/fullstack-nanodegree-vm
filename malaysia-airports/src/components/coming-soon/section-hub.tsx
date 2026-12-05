import type { Metadata } from 'next';
import { AIRPORTS, type Airport, type Lang } from '@/content';
import { IMAGES, type ImageId } from '@/content/images';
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
import { toMediaImage } from '@/components/ui/media';
import { ComingSoonBadge, HERO_SETTLE, HERO_TOP, riseClass } from './coming-soon-page';
import { airportIntro, heroImageFor, type PageSection } from './coming-soon-model';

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
  flights: { sections: ['flights'], copy: 'flights', image: 'apron-night' },
  facilities: { sections: ['facilities', 'map', 'lounges', 'transit'], copy: 'facilities', image: 'klia-t1-roof' },
  map: { sections: ['map'], copy: 'map', image: 'klia-t1-aerial' },
  lounges: { sections: ['lounges'], copy: 'lounges', image: 'klia-t1-canopy' },
  'shop-dine': { sections: ['shop-dine'], copy: 'shopDine', image: 'nasi-lemak' },
  transport: { sections: ['transport', 'parking'], copy: 'transport', image: 'klia-ekspres' },
  parking: { sections: ['parking'], copy: 'parking', image: 'penang-bridge' },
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
  const { ready, soon } = hubAirports(hub);
  // Photo cards for the ready airports the library has a photograph of (never another airport's);
  // the other ready airports in a compact list under them.
  const featured = ready.filter((entry) => heroImageFor(entry.airport.slug));
  const also = ready.filter((entry) => !heroImageFor(entry.airport.slug));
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
        image={toMediaImage(photo, lang, { credit: true })}
        preload
        scrim="left"
        size="medium"
        data-section-hub={hub}
        className={cn('min-h-[32rem] md:min-h-[34rem]', HERO_SETTLE, HERO_TOP)}
        contentClassName="pt-24 md:pt-20"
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
        <p className="type-caption mt-6 max-w-[36rem] text-ink-2">{t('comingSoonPages.photoNote', { alt: photo.alt[lang] })}</p>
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
                  const image = heroImageFor(airport.slug)!;
                  const wide = spans[index] > 1;
                  return (
                    <li
                      key={airport.slug}
                      className={cn(
                        'group/card on-media relative isolate flex min-h-64 min-w-0 flex-col justify-end overflow-hidden rounded-3xl bg-midnight p-5 text-ink shadow-md has-[a[data-card-main]:focus-visible]:focus-ring sm:p-6 lg:min-h-72',
                        SPAN_CLASS[spans[index]],
                        featured.length % 2 === 1 && index === 0 && 'sm:max-lg:col-span-2',
                        riseClass(index),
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
                      <div className="scrim-behind -mx-5 -mb-5 rounded-b-[inherit] px-5 pt-10 pb-5 [--scrim-behind-fade:3rem] sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6">
                        <p className="type-caption font-semibold tracking-[0.12em] text-ink-2 uppercase">
                          {intro?.kind} · {airport.code}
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
            {also.length > 0 ? (
              <>
                <h3 className="type-title-md mt-10 text-ink">{featured.length > 0 ? t('comingSoonPages.hub.readyAlso') : t('comingSoonPages.hub.readyTitle')}</h3>
                <ul className="reveal-group mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {also.map(({ airport, sections }) => {
                    const intro = airportIntro(airport.slug, lang);
                    return (
                      <li key={airport.slug} className="group/card relative flex min-w-0 items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs transition-[border-color,box-shadow] duration-base hover:border-line-strong hover:shadow-md has-[a:focus-visible]:focus-ring">
                        <span className="type-caption flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold-soft font-semibold tracking-[0.06em] text-gold-ink">{airport.code}</span>
                        <span className="min-w-0 flex-1">
                          <LocaleLink href={sectionPath(airport.slug, sections[0])} className="type-title-sm block text-ink outline-none after:absolute after:inset-0 after:rounded-[inherit]">
                            {intro?.airport.shortName ?? airport.shortName}
                          </LocaleLink>
                          <span className="type-caption block text-ink-2">{config.sections.length > 1 ? sections.map(sectionLabel).join(' · ') : intro?.kind}</span>
                        </span>
                        <Icon name="arrow-right" size="sm" className="shrink-0 text-ink-3 transition-transform duration-base motion-ok:group-hover/card:translate-x-0.5" />
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}
          </section>
        ) : null}

        {/* Coming soon: every other airport, by region; each opens its coming-soon page. */}
        {soon.length > 0 ? (
          <section aria-labelledby="hub-soon">
            <div className="flex flex-wrap items-center gap-3">
              <ComingSoonBadge label={t('comingSoonPages.hub.soonTitle')} />
            </div>
            <h2 id="hub-soon" className="type-display-sm mt-4 text-ink">
              {t.count('comingSoonPages.hub.soonLead' as PluralKey, soon.length)}
            </h2>
            <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-2">
              {regions.map((region) => (
                <div key={region.id} className="min-w-0">
                  <h3 className="type-title-sm border-b border-line pb-3 text-ink">{region.label}</h3>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {region.airports.map((airport) => {
                      const intro = airportIntro(airport.slug, lang);
                      return (
                        <li key={airport.slug}>
                          <LocaleLink
                            href={sectionPath(airport.slug, primary)}
                            className="group/soon flex min-h-12 items-center gap-3 rounded-xl border border-dashed border-line-strong px-3.5 py-2 transition-colors duration-fast hover:border-ink hover:bg-page-subtle"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="type-body-sm block font-semibold text-ink">
                                {intro?.airport.shortName ?? airport.shortName} <span className="type-caption font-semibold tracking-[0.06em] text-ink-2">{airport.code}</span>
                              </span>
                              <span className="type-caption block text-ink-2">{intro?.kind}</span>
                            </span>
                            <span className="type-caption inline-flex shrink-0 items-center gap-1.5 font-semibold text-ink-2">
                              <span aria-hidden="true" className="size-1.5 rounded-full border border-current" />
                              {t('comingSoonPages.badge')}
                            </span>
                          </LocaleLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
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
