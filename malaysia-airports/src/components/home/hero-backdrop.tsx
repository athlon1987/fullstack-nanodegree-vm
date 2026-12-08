import type { SiteImage } from '@/content/images';
import type { Lang } from '@/content/types';
import type { SiteVideo } from '@/content/videos';
import { cn } from '@/lib/cn';
import { HeroClip, HeroDrift } from '@/components/ui/hero-motion-layers';
import { ART_DIRECTED_POSITION, artDirection, videoPosterImage } from '@/components/ui/media';
import { Photo } from '@/components/ui/photo';
import { HeroArt } from './hero-art';

/**
 * The picture behind the home hero: the first photograph of `HOME_HERO_IMAGES` when the photo
 * library has one, otherwise the illustrated "KLIA at dusk" (`HeroArt`). Either way it fills the
 * hero's box, which is sized by its content, so nothing moves when the image arrives.
 *
 * The photograph is the page's LCP element (redesign 1b, docs/qa/fixes/redesign1b-integrate.md):
 * in the static HTML, preloaded with `fetchPriority="high"`, never lazy, no entrance animation or
 * transition, `sizes="100vw"`, quality 65 (55 for the phone renditions: a band above the
 * words, redesign 3), served as AVIF or WebP by the image optimizer through `Photo` (no client code). Art direction: on
 * a phone the hero is a tall slice of a wide photograph, so it is framed on the white column that
 * fans out of the roof; from 768 px it is framed to the right, with the words on the left.
 *
 * Legibility: the veil under the header (`scrim-header`) and a soft depth at the foot, where the
 * glass panels sit. The headline block carries its own feathered scrim (`scrim-feather`, set by the
 * hero). The illustration is dark where text sits, so it needs neither.
 */
/**
 * Where the home hero's photograph is framed (fractions of the photograph). The KLIA Terminal 1
 * canopy: the column node sits at about (0.66, 0.95) and its white branches fan up to the left and
 * right. Phones see a slice about a fifth of its width, so the slice follows the main branch up to
 * the roof; from 768 px the frame keeps the fan on the right, away from the words.
 */
const HOME_HERO_FRAMING: Partial<Record<string, Parameters<typeof artDirection>[1]>> = {
  'klia-t1-canopy': { base: { x: 0.6, y: 0.5 }, md: { x: 0.8, y: 0.5 } },
  // Polish 1b: the Terminal 1 roof canopies against the sky. Phones (a band about as tall as it is
  // wide) keep the first canopies and the sky beside them; wide screens keep the canopy tops.
  'klia-t1-roof': { base: { x: 0.3, y: 0.45 }, md: { x: 0.5, y: 0.4 } },
  // Round 11: the home's clip, Langkawi's bay at Kuah. Phones keep the clip's focal point (its phone
  // crop is cut around it, so the poster and the clip show the same part); wide screens keep the
  // bay and the cape to the right of the headline, the town and hills above.
  'langkawi-coast': { md: { x: 0.6, y: 0.45 } },
  // Redesign 1c: Mount Kinabalu at sunset. Phones (a band a little narrower than the photograph)
  // keep the whole summit; wide screens keep the sunlit ridge above the forest, the summit to the
  // right of the headline.
  'mount-kinabalu': { base: { x: 0.5, y: 0.4 }, md: { x: 0.6, y: 0.42 } },
};

/**
 * Round 11 (client request 2): `motion` makes the picture move (the home is a key page): with a
 * clip, its poster is the picture (the LCP element, framed like a photograph) and the clip plays
 * over it once the page has loaded; either way the picture drifts slowly until paused. The
 * Pause/Play button is the hero's (`HomeHero`).
 */
export function HeroBackdrop({ photo, lang, motion }: { photo?: SiteImage; lang: Lang; motion?: { video?: SiteVideo } }) {
  const video = motion?.video;
  const framing = artDirection(video ? video.focal : photo?.focal, HOME_HERO_FRAMING[video ? video.id : (photo?.id ?? '')]);
  const picture = video ? (
    <>
      <Photo
        image={videoPosterImage(video, lang)}
        sizes="100vw"
        quality={65}
        phoneQuality={55}
        priority
        artDirected
        style={framing}
        className={cn('hero-settle object-cover', ART_DIRECTED_POSITION)}
      />
      <HeroClip video={video} style={framing} className={ART_DIRECTED_POSITION} />
    </>
  ) : photo ? (
    <Photo
      image={{ src: photo.src, alt: photo.alt[lang], blurDataURL: photo.blurDataURL }}
      sizes="100vw"
      quality={65}
      phoneQuality={55}
      priority
      artDirected
      style={framing}
      className={cn('hero-settle object-cover', ART_DIRECTED_POSITION)}
    />
  ) : null;
  return (
    // Polish 1b (critique-redesign1b item 2): on phones the photograph is a band at the top of the
    // hero (`--hero-band`, set by the hero), not a slice behind every control; the controls below
    // it sit on midnight.
    <div aria-hidden={picture ? undefined : true} className="absolute inset-0 -z-10 overflow-hidden bg-midnight max-md:bottom-auto max-md:h-[var(--hero-band,100%)]">
      {picture ? (
        <>
          {/* Round 14 (spec 7.4, M-T13): the layer that grows to 1.06 as the hero scrolls out (a view
              timeline in globals.css, motion-ok only; at scroll 0 it is the identity). Its own layer,
              so the drift (`transform`) and the settle (`scale`) below keep theirs. */}
          <div data-hero-picture="" className="absolute inset-0">
            {motion ? <HeroDrift video={video}>{picture}</HeroDrift> : picture}
          </div>
          <span aria-hidden="true" className="scrim-header absolute inset-x-0 top-0 h-[calc(var(--spacing-header)+6rem)]" />
          {/* Polish 1b (critique-redesign1b item 3): depth only in the bottom third, behind the tiles
              (solid glass panels of their own), so the rest of the photograph is at full strength;
              the words carry their own feathered scrim. On phones, the band's foot melts into the
              midnight ground under the search card. */}
          {/* Closing fix (VA6 item 1): from 768 px the scrim starts two thirds down the hero's fixed
              height (`--hero-min`, set by the hero) rather than a third of its final height, so it
              does not move when content parsed late makes the hero taller (Malay at 1440 px). */}
          <span aria-hidden="true" className="scrim-bottom absolute inset-x-0 bottom-0 h-1/3 opacity-55 max-md:h-12 max-md:opacity-100 md:top-[calc(var(--hero-min,100%)*2/3)] md:h-auto" />
        </>
      ) : (
        <HeroArt className="absolute inset-0" />
      )}
    </div>
  );
}
