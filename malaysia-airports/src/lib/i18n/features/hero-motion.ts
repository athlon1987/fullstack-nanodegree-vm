/**
 * Interface copy for: the moving heroes of round 11 (client request 2), their Pause/Play button
 * and the note under a hero whose picture is an illustrative clip.
 *
 * Read in Server Components only (`HeroMotionControl` passes the names to the button as props),
 * so the namespace is in `SCOPED_NAMESPACES` and adds nothing to every page's HTML. `heroMotionMs`
 * must have exactly the same keys as `heroMotionEn` (TypeScript enforces it). The Malay copy is a
 * draft pending review by a native-speaking editor.
 */
export const heroMotionEn = {
  pauseVideo: 'Pause the background video',
  playVideo: 'Play the background video',
  videoPaused: 'Background video paused',
  videoPlaying: 'Background video playing',
  pauseMotion: 'Pause the background motion',
  playMotion: 'Play the background motion',
  motionPaused: 'Background motion paused',
  motionPlaying: 'Background motion playing',
  /** Under a network page's hero, as `comingSoonPages.photoNote` is for a photograph. */
  videoNote: 'Illustrative video: {alt}',
};

export const heroMotionMs: typeof heroMotionEn = {
  pauseVideo: 'Jeda video latar',
  playVideo: 'Mainkan video latar',
  videoPaused: 'Video latar dijeda',
  videoPlaying: 'Video latar dimainkan',
  pauseMotion: 'Jeda gerakan latar',
  playMotion: 'Mainkan gerakan latar',
  motionPaused: 'Gerakan latar dijeda',
  motionPlaying: 'Gerakan latar dimainkan',
  videoNote: 'Video hiasan: {alt}',
};
