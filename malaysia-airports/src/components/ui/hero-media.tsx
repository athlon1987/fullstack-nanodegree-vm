import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { SiteVideo } from '@/content/videos';
import { HeroClip, HeroDrift, HeroMotionControl } from './hero-motion';
import { objectPosition, type MediaImage } from './media';
import { Photo } from './photo';

/** Reserved heights. The box grows with its content, never shrinks below these. */
const SIZES = {
  /** A home or airport hero: about a laptop screen. */
  tall: 'min-h-[34rem] md:min-h-[40rem] lg:min-h-[44rem]',
  /** A section page header. */
  medium: 'min-h-[24rem] md:min-h-[28rem]',
  /** A slim band above a page title. */
  short: 'min-h-[14rem] md:min-h-[18rem]',
} as const;

export interface HeroMediaProps extends HTMLAttributes<HTMLElement> {
  image: MediaImage;
  /**
   * Where the words sit and how the photograph is darkened behind them.
   *   bottom  the content block carries its own scrim (`scrim-behind`), however tall it grows
   *   left    on wider screens the content sits on the left, aligned with the page column, on a
   *           scrim that fades out to its right; on phones it behaves as `bottom`
   *   full    an even veil for mood only: put the words on a `GlassPanel`
   *   none    no scrim: only for a hero with no words over the photograph
   * Default `bottom`.
   */
  scrim?: 'bottom' | 'left' | 'full' | 'none';
  /** Reserved height. Default `tall`. */
  size?: keyof typeof SIZES;
  /** Inset inside the page gutter with 28 px corners, instead of edge to edge. */
  inset?: boolean;
  /**
   * The hero is the largest thing on the first screen: preload it with high priority. Only one
   * image per page. The heading over it stays in the static HTML (never behind a Suspense boundary).
   */
  preload?: boolean;
  /** The image's `sizes`. Default `100vw` (or the page width when `inset`). */
  sizes?: string;
  as?: ElementType;
  /** Classes for the content block (its width, alignment and padding). */
  contentClassName?: string;
  /**
   * Polish 0 (critique round 10, item 4): below `md` the photograph is a 15rem band of its own at
   * the top, with no scrim over it, and the words follow on midnight (the KLIA overview's phone
   * pattern), instead of words over a heavily darkened photograph. From `md` nothing changes.
   */
  phoneBand?: boolean;
  /** Shown as a small, quiet credit in the corner. Defaults to `image.credit`. Pass `null` to hide. */
  credit?: ReactNode;
  /**
   * Round 11 (client request 2): a key page's moving hero (`heroMotionFor()` in
   * `src/content/videos.ts`). `{}`: the photograph drifts slowly; `{ video }`: its clip plays over
   * `image`, which is then the clip's poster (`videoPosterImage`). Either way a Pause/Play button
   * sits in the top right corner (shown only where motion is allowed).
   */
  motion?: { video?: SiteVideo };
  children?: ReactNode;
}

/**
 * A full-bleed photograph with words over it, the space reserved before the image arrives (no
 * layout shift). Round 10: the photograph settles from a slight zoom once as the page opens
 * (`hero-settle`, only where motion is allowed); it is shown from its first frame, and the words
 * over it never move. The content block is an `on-media` scope: every component inside it takes the
 * light ink and the light focus ring, and its text meets 4.5:1 even over a white photograph.
 *
 * @example
 * <HeroMedia image={toMediaImage(IMAGES.kliaT1Hall, lang)} preload scrim="left">
 *   <h1 className="type-display-2xl text-ink">{t('home.headline')}</h1>
 *   <p className="type-lead mt-4 text-ink-2">{t('home.lead')}</p>
 * </HeroMedia>
 */
export function HeroMedia({
  image,
  scrim = 'bottom',
  size = 'tall',
  inset = false,
  preload = false,
  sizes,
  as: Comp = 'section',
  contentClassName,
  phoneBand = false,
  credit,
  motion,
  className,
  children,
  ...rest
}: HeroMediaProps) {
  const creditText = credit === undefined ? image.credit : credit;
  const photo = (
    <Photo
      image={image}
      sizes={sizes ?? (inset ? '(min-width: 80rem) 77.5rem, 100vw' : '100vw')}
      quality={65}
      phoneQuality={55}
      priority={preload}
      className="hero-settle object-cover"
    />
  );
  return (
    <Comp
      className={cn(
        'relative isolate flex flex-col justify-end overflow-hidden bg-midnight [--hero-inline-start:max(var(--spacing-gutter),calc((100vw_-_77.5rem)/2_+_var(--spacing-gutter)))]',
        SIZES[size],
        inset && 'mx-gutter overflow-hidden rounded-3xl shadow-lg',
        className,
      )}
      data-hero-motion={motion ? (motion.video ? 'video' : 'drift') : undefined}
      {...rest}
    >
      <div className={cn('absolute inset-0 -z-10 overflow-hidden', inset && 'rounded-[inherit]', phoneBand && 'max-md:bottom-auto max-md:h-60')}>
        {/* Redesign 3: a server-rendered `<img>` (`Photo`), so a page with a hero ships no image
            script. On a phone the words cover most of the photograph on their scrim: quality 55. */}
        {motion ? (
          // Round 11: the picture (and its clip) drift together, so the clip fades in exactly over its poster.
          <HeroDrift video={motion.video}>
            {photo}
            {motion.video ? <HeroClip video={motion.video} phoneCrop={!phoneBand} style={{ objectPosition: objectPosition(image.focal) }} /> : null}
          </HeroDrift>
        ) : (
          photo
        )}
        {scrim === 'full' ? <span aria-hidden="true" className="absolute inset-0 scrim-full" /> : null}
        {/* A soft top veil keeps the photograph calm under the header. */}
        {scrim !== 'none' ? <span aria-hidden="true" className={cn('absolute inset-x-0 top-0 h-28 scrim-top opacity-60', phoneBand && 'max-md:hidden')} /> : null}
        {/* The phone band's foot melts into the midnight the words stand on. */}
        {phoneBand ? <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-10 bg-[linear-gradient(to_top_in_oklab,var(--color-midnight),transparent)] md:hidden" /> : null}
      </div>
      {children ? (
        <div
          className={cn(
            'on-media relative w-full text-ink',
            // With `phoneBand` the phone words stand on midnight (no scrim); from md the `left` scrim is
            // the feather alone: a `md:scrim-behind` here would come later in the stylesheet than
            // `md:scrim-feather` and replace its full-height layer with a gradient that is clear at the
            // top (Polish 0: measured 2.83:1 under a lead over a bright beach before this guard).
            (scrim === 'bottom' || scrim === 'left') && (phoneBand ? scrim === 'bottom' && 'md:scrim-behind' : 'scrim-behind'),
            phoneBand && 'max-md:mt-60',
            scrim === 'left' && 'md:flex md:w-fit md:max-w-full md:flex-1 md:flex-col md:justify-end md:scrim-feather',
          )}
        >
          <div
            className={cn(
              'mx-auto w-full max-w-page px-gutter pt-10 pb-10 md:pb-14',
              scrim === 'left' &&
                'md:mx-0 md:w-[min(40rem,100vw)] md:max-w-none md:pt-24 md:pb-16 lg:w-[calc(var(--hero-inline-start)_+_38rem)] lg:pl-(--hero-inline-start)',
              contentClassName,
            )}
          >
            {children}
          </div>
        </div>
      ) : null}
      {/* Polish 0 (critique 11-0, issue 10): the Pause/Play button in one place on every hero, as on
          the home: the bottom right corner from 768 px, the credit beside it; on a phone the top right. */}
      {motion ? <HeroMotionControl video={Boolean(motion.video)} className="top-3 right-3 md:top-auto md:bottom-2" /> : null}
      {creditText ? (
        // Phones: under the words (never over them); wider screens: the bottom-right corner.
        <p className={cn('type-caption relative z-10 mx-gutter mb-3 self-end rounded-pill bg-[color-mix(in_srgb,var(--color-scrim)_78%,transparent)] px-2.5 py-0.5 text-on-midnight-dim md:absolute md:right-3 md:bottom-3 md:m-0 md:max-w-[60%]', motion && 'md:right-15 md:bottom-[1.0625rem]')}>
          {creditText}
        </p>
      ) : null}
    </Comp>
  );
}
