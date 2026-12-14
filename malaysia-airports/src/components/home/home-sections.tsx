import { FEATURED_AIRPORT_SLUGS, getAirport, localizeAirport } from '@/content/airports';
import { IMAGES, objectPosition, type ImageId, type SiteImage } from '@/content/images';
import type { Lang } from '@/content/types';
import { heroMotionFor, type VideoId } from '@/content/videos';
import { getT } from '@/lib/i18n';
import { Reveal } from '@/lib/motion';
import { nodeLabel } from '@/lib/nav/site-tree';
import { LocaleLink } from '@/components/common/locale-link';
import { AirportVignette } from '@/components/art/airport-vignette';
import { Container } from '@/components/ui/container';
import { DeferredImage } from '@/components/ui/deferred-image';
import { Icon } from '@/components/ui/icon';
import { ART_DIRECTED_POSITION, artDirection, videoPosterImage } from '@/components/ui/media';
import { Photo } from '@/components/ui/photo';
import { HomeFlightField } from './home-flight-field';
import { HomeHeroClip, HomeHeroPause } from './home-hero-media';
import { PLACE_GROUNDS, placePhoto } from './place-photo';

/*
 * Round 15 home (spec 3.2, PG-1; mockups `home-phone.png`, `home-desktop.png`): four blocks and
 * nothing else. 1 the hero (a still photograph on phones, the clip with Pause from 48rem, D-3) with
 * the h1 and one flight field; 2 Explore, the nine equal tiles (`home-explore.tsx`); 3 the departures
 * preview (`home-departures-stub.tsx` until integration); 4 Choose your airport (six photo tiles and
 * "All 39 airports"). Then the credits line and the footer. Everything round 14 had besides (the mode
 * tabs, the notice band, "Departing now", the journey, concierge and shop-and-dine sections, Discover
 * Malaysia) is gone or lives where spec 4.2 says.
 */

/* ---- 1 Hero ------------------------------------------------------------------------------------ */

/** The hero's clip (round 13's "KLIA and rimba"): its poster is the still on phones and under reduced motion. */
function homeVideo() {
  return heroMotionFor('home')?.video;
}

/**
 * The hero: 260 px on phones (the photograph, the h1 on two lines, the field at its foot, all above
 * the Explore grid on the first screen), about 560 px from 48rem (the clip full bleed, the words
 * and field centred on the left, Pause top right). The poster is the page's LCP element (preloaded,
 * never lazy). The `h1` and the field are in the static HTML; the field works without JavaScript.
 *
 * `data-hero-under-header`, `data-hero-picture` and `data-hero-words` keep round 14's scroll-out
 * effect (the picture grows to 1.06 and the words rise 32 px as the hero leaves, transform only,
 * motion allowed only; globals.css).
 */
export function HomeHero({ lang }: { lang: Lang }) {
  const t = getT(lang);
  const video = homeVideo();
  // Phones: the bottom-left of the frame (fields, river and the wing's edge) at 1.25, as the mockup;
  // wider: the clip's own focal point.
  const framing = artDirection(video?.focal, { base: { x: 0, y: 1 } });
  return (
    <section aria-labelledby="home-title" data-block="hero" data-hero-under-header="" data-hero-motion={video ? 'video' : undefined} className="home-hero">
      {/* The hero's first control (round 13): Pause, only where the clip exists. */}
      {video ? <HomeHeroPause labels={[t('heroMotion.pauseVideo'), t('heroMotion.playVideo'), t('heroMotion.videoPaused'), t('heroMotion.videoPlaying')]} className="home-hero-pause" /> : null}
      <div className="home-hero-media" aria-hidden={video ? undefined : true}>
        <div data-hero-picture="" className="absolute inset-0">
          {video ? (
            <div data-home-poster="" className="absolute inset-0">
              <Photo image={videoPosterImage(video, lang)} sizes="100vw" quality={65} phoneQuality={55} priority artDirected style={framing} className={`object-cover ${ART_DIRECTED_POSITION}`} />
              <HomeHeroClip video={video} style={framing} className={ART_DIRECTED_POSITION} />
            </div>
          ) : null}
        </div>
        <span aria-hidden="true" className="home-hero-scrim" />
      </div>
      <Container className="home-hero-body">
        <div data-hero-words="" className="home-hero-words">
          <h1 id="home-title" className="home-hero-title">
            {t('home.headlineTaskLead')} {t('home.headlineTaskAccent')}
          </h1>
          <p className="home-hero-lead type-lead">{t('homePages.hero.lead')}</p>
        </div>
        <HomeFlightField className="home-hero-field" />
      </Container>
    </section>
  );
}

/* ---- 4 Choose your airport --------------------------------------------------------------------- */

/** One airport tile: its photograph (or its ground and line drawing), the name and the code, the whole tile one link. */
function AirportTile({ slug, lang }: { slug: string; lang: Lang }) {
  const record = getAirport(slug);
  if (!record) return null;
  const airport = localizeAirport(record, lang);
  const photo = placePhoto(slug);
  return (
    <li className="home-airport">
      <LocaleLink href={`/${slug}`} className="home-airport-link">
        <span aria-hidden="true" className="home-airport-media" style={photo ? undefined : { backgroundImage: PLACE_GROUNDS[slug] ?? PLACE_GROUNDS.szb }}>
          {photo ? (
            <DeferredImage
              src={photo.src}
              alt=""
              sizes="(min-width: 48rem) 30vw, 48vw"
              quality={60}
              blurDataURL={photo.blurDataURL}
              style={{ objectPosition: objectPosition(photo) }}
              className="object-cover"
            />
          ) : (
            <AirportVignette code={airport.code} ground="sunken" className="on-media absolute inset-x-0 top-[-8%] left-[28%] w-[78%] bg-transparent text-ink opacity-80 [&_.fill-surface-sunken]:fill-transparent" />
          )}
        </span>
        <span className="home-airport-words">
          <span className="home-airport-name">{airport.shortName}</span>
          <span className="sr-only">, </span>
          <abbr title={airport.name} className="home-airport-code">
            {airport.code}
          </abbr>
        </span>
      </LocaleLink>
    </li>
  );
}

/**
 * Spec 3.2 block 4: "Choose your airport." Six equal 3:2 photo tiles with the name and code only
 * (KLIA, Penang, Kota Kinabalu, Kuching, Langkawi, Subang: two columns on phones, three from
 * 48rem), then "All 39 airports ›". Statistics, maps and the gateway group of round 14 live on
 * Our airports and `/airports` (spec 4.2, SH-H4).
 */
export function HomeAirports({ lang }: { lang: Lang }) {
  const t = getT(lang);
  return (
    <section aria-labelledby="home-airports-title" data-block="airports" className="home-airports">
      <h2 id="home-airports-title" className="type-display-sm mb-4 text-balance text-ink md:type-display-md md:mb-6">
        {t('homePages.airports.title')}
      </h2>
      {/* Spec 3.1: the round-14 Reveal on a block wholly below the fold (at 390 and 1440 alike). */}
      <Reveal as="ul" stagger className="home-airport-grid" data-proportion="home-airports" aria-labelledby="home-airports-title">
        {FEATURED_AIRPORT_SLUGS.map((slug) => (
          <AirportTile key={slug} slug={slug} lang={lang} />
        ))}
      </Reveal>
      <LocaleLink href="/airports" className="link-action mt-3.5">
        {nodeLabel('airports', t)}
        <Icon name="chevron-right" size="sm" strokeWidth={2} />
      </LocaleLink>
    </section>
  );
}

/* ---- Credits ----------------------------------------------------------------------------------- */

/**
 * Every photograph and video the home renders, by manifest id, for the end-of-page credits line
 * (HO-8, D-4): the hero's clip (which brings the rainforest photograph it cross-fades into) and the
 * six airport tiles' photographs. With more than two credited assets the line reads "Photo credits
 * for this page ›" (`/credits#for-home`).
 */
export function homeMediaIds(): (ImageId | VideoId)[] {
  const video = homeVideo();
  const photos = FEATURED_AIRPORT_SLUGS.flatMap((slug) => {
    const photo: SiteImage | undefined = placePhoto(slug);
    return photo && Object.prototype.hasOwnProperty.call(IMAGES, photo.id) ? [photo.id as ImageId] : [];
  });
  return [...(video ? [video.id as VideoId] : []), ...photos];
}
