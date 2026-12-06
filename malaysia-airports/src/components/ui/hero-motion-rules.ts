/**
 * Round 11 (client request 2, "the homepage main image needs to be motion rather than a still
 * frame; do so for all key pages"): when a hero's licensed clip may load and play. Pure functions,
 * so the rules are unit-tested (`hero-motion-rules.test.ts`) and the client component
 * (`hero-video.tsx`) stays a few lines. Design rules: `docs/design/design-system.md`, section 7.8.
 *
 * The poster (a graded frame of the clip, the page's LCP element) is always painted first. The
 * clip's file is attached only once the page has loaded, while the hero is in view, and never when
 * the visitor asks for less motion (the system setting or the site's own Display setting), asks
 * to save data, is on a 2G-class connection, or is on a phone on 3G. It pauses when the hero leaves the view, when the
 * tab is hidden and when the visitor presses Pause (remembered for the session).
 */

export interface MotionEnvironment {
  /** `prefers-reduced-motion: reduce`, or the site's Display setting (`data-motion="reduce"` on `<html>`). */
  reducedMotion: boolean;
  /** `navigator.connection.saveData` (the browser's or the operating system's data saver). */
  saveData: boolean;
  /** `navigator.connection.effectiveType`, where the browser reports it (`slow-2g`, `2g`, `3g`, `4g`). */
  effectiveType?: string;
  /** Below `md` (`PHONE_QUERY`): the phone band's rendition. */
  phone?: boolean;
}

/**
 * Whether the clip must not load at all: reduced motion, Save-Data, a 2G-class connection, or
 * (polish 0, critique 11-0 issue 5) a phone on 3G, where the clip's 0.3 MB would compete with the
 * page itself; the poster drifts instead.
 */
export function videoBlocked({ reducedMotion, saveData, effectiveType, phone = false }: MotionEnvironment): boolean {
  return reducedMotion || saveData || effectiveType === 'slow-2g' || effectiveType === '2g' || (phone && effectiveType === '3g');
}

export interface PlayState {
  /** The window's `load` event has fired (the poster and the rest of the first view are in). */
  loaded: boolean;
  /** Some of the hero is in the viewport. */
  inView: boolean;
  /** `document.hidden`: the tab is in the background. */
  hidden: boolean;
  /** The visitor pressed Pause (this session). */
  paused: boolean;
  /** `videoBlocked()`. */
  blocked: boolean;
}

/** Whether the clip should be playing now. A clip that may not play is never attached either. */
export function shouldPlay({ loaded, inView, hidden, paused, blocked }: PlayState): boolean {
  return loaded && inView && !hidden && !paused && !blocked;
}

/**
 * A clip's four files, in this order: the desktop rendition (about 1280 px wide) as VP9 WebM and as
 * H.264 MP4, then the phone rendition as WebM and MP4 (the phone band's 4:3 crop, or, under the
 * network pages' wider band, the 640 px whole-frame `band` rendition). Written on the `<video>` as
 * `data-files`.
 */
export type VideoFiles = readonly [webm: string, mp4: string, phoneWebm: string, phoneMp4: string];

/** Below `md` (768 px), where every hero shows its picture as a band (the phone crop). */
export const PHONE_QUERY = '(max-width: 47.99rem)';

/** The file to attach: the phone rendition on a phone, VP9 WebM where the browser plays it, else H.264 MP4. */
export function pickVideoSource(files: VideoFiles, { phone, webm }: { phone: boolean; webm: boolean }): string {
  return files[(phone ? 2 : 0) + (webm ? 0 : 1)];
}

/** Reads the environment in the browser (never during render). */
export function readMotionEnvironment(): MotionEnvironment {
  const setting = document.documentElement.dataset.motion;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return {
    reducedMotion: setting === 'reduce' || setting === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: Boolean(connection?.saveData),
    effectiveType: connection?.effectiveType,
    phone: matchMedia(PHONE_QUERY).matches,
  };
}
