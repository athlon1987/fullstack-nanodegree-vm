import type { CSSProperties, ReactNode } from 'react';
import type { SiteVideo } from '@/content/videos';
import { cn } from '@/lib/cn';

/**
 * Round 11 (client request 2): the moving layers of a key page's hero, as plain server markup (no
 * client code, no server-only imports: some heroes, such as the service pages' place band, are
 * also rendered inside Client Components). The hero's Pause/Play button (`HeroMotionToggle`) is the
 * only client code: it attaches and plays the clip and pauses the drift.
 */

/**
 * The layer that drifts (`.hero-drift` in globals.css: a 26 s push and drift, transform only,
 * back and forth, only where motion is allowed; it rests while paused or out of view). The
 * picture, and the clip where there is one, go inside, so the clip fades in exactly over its
 * poster. It fills its positioned parent.
 */
export function HeroDrift({ children, className, video }: { children: ReactNode; className?: string; video?: SiteVideo }) {
  // Polish 0 (critique 11-0, issue 3): a layer holding a clip does not drift (`:has(.hero-video)` in
  // globals.css): the 110 % push softened footage that is already only 1280 px wide. A clip can
  // ask for a still zoom on phones (`phoneZoom`), applied to poster and clip together so they stay
  // aligned: KLIA's crops the airline's winglet logo out of the phone band.
  const zoom = video?.phoneZoom;
  return (
    <div
      data-phone-zoom={zoom ? '' : undefined}
      style={zoom ? ({ '--phone-zoom': zoom.scale, '--phone-zoom-origin': zoom.origin } as CSSProperties) : undefined}
      className={cn('hero-drift absolute inset-0', className)}
    >
      {children}
    </div>
  );
}

/**
 * A clip, over its poster: in the static HTML with no source (`preload="none"`), its four files in
 * `data-files` (see `VideoFiles`); `HeroMotionToggle` attaches one only when the loading rules
 * allow it (`hero-motion-rules.ts`). Muted, looped, inline and decorative (hidden from assistive
 * technology); the files have no audio track. Frame it like its poster (`className`, `style`).
 *
 * `phoneCrop={false}` gives phones the clip's `band` rendition instead: the phone crop (about 4:3)
 * matches a poster framed in a band of about that shape (the home's and the airports' phone bands);
 * a wider band (`HeroMedia phoneBand`, about 1.6:1) shows more of the poster than the crop holds, so
 * the clip would zoom in as it fades over the poster. The band rendition is the whole frame at 640 px
 * (round 12, critique 11-1 issue 5: phones used to get the 1280 px desktop file, 808 KB for a 390 x
 * 240 band); a clip without one falls back to the desktop file (`videos.test.ts` requires it).
 */
export function HeroClip({ video, className, style, phoneCrop = true }: { video: SiteVideo; className?: string; style?: CSSProperties; phoneCrop?: boolean }) {
  const phone = phoneCrop ? video.phone : (video.band ?? video.desktop);
  return (
    <video
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      data-hero-video=""
      data-files={[video.desktop.webm, video.desktop.mp4, phone.webm, phone.mp4].join(' ')}
      className={cn('hero-video', className)}
      style={style}
    />
  );
}
