'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useHydrated } from '@/lib/hooks/use-store';
import { PHONE_QUERY, pickVideoSource, readMotionEnvironment, shouldPlay, videoBlocked, type VideoFiles } from './hero-motion-rules';
import { getPaused, getServerPaused, setPaused, subscribePaused } from './hero-motion-store';

/** The names, in order: Pause, Play, said after pausing, said after playing. */
export type HeroMotionLabels = readonly [pause: string, play: string, paused: string, playing: string];

/**
 * Round 11 (WCAG 2.2.2 Pause, Stop, Hide): the visible Pause/Play button of a moving hero, and the
 * hero's only client code. It is in the static HTML and shown only where motion is allowed
 * (`.hero-motion-toggle` in globals.css: hidden under reduced motion, either source, and in print).
 *
 * - The drift (`.hero-drift`) rests while the button says paused or the hero is out of view
 *   (`data-paused`, `data-offscreen`, read by a `:has()` rule in globals.css).
 * - The hero's clip (`HeroClip`, if any) is attached only when `shouldPlay` allows it: after the
 *   window's load, in view, the tab visible, not paused, never under reduced motion, Save-Data or
 *   2G. It then plays muted and fades in over its poster on its first frame (`data-ready`).
 *   Reduced motion switched on later hides the clip (`display: none`), which the observer reports
 *   as out of view, so it pauses.
 * - The choice holds for the session (`hero-motion-store.ts`); its name says what pressing does,
 *   and a polite status line confirms it.
 * - Round 11 verification: that status line is a page-level announcement, so it lives at the end of
 *   `<body>` (a portal, from hydration on: it is empty until the button is pressed), not inside the
 *   hero. Inside `<main>` it made a second status region next to a page's own (the guides hub's
 *   "11 guides" count, `e2e/guides.spec.ts`).
 *
 * Kept small (it ships with every key page): its look is in globals.css, not in class strings.
 */
export function HeroMotionToggle({ labels, className }: { labels: HeroMotionLabels; className: string }) {
  const paused = useSyncExternalStore(subscribePaused, getPaused, getServerPaused);
  const [offscreen, setOffscreen] = useState(false);
  const [said, setSaid] = useState('');
  const hydrated = useHydrated();
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const hero = ref.current!.closest('[data-hero-motion]')!;
    const video = hero.querySelector<HTMLVideoElement>('[data-hero-video]');
    let loaded = document.readyState === 'complete';
    let inView = false;
    const update = () => {
      if (!video) return;
      if (!shouldPlay({ loaded, inView, hidden: document.hidden, paused: getPaused(), blocked: videoBlocked(readMotionEnvironment()) })) return video.pause();
      if (!video.getAttribute('src')) {
        video.muted = true;
        video.src = pickVideoSource(video.dataset.files!.split(' ') as unknown as VideoFiles, { phone: matchMedia(PHONE_QUERY).matches, webm: video.canPlayType('video/webm; codecs="vp9"') !== '' });
        video.onplaying = () => video.setAttribute('data-ready', '');
      }
      video.play().catch(() => {});
    };
    const onLoad = () => {
      loaded = true;
      update();
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      setOffscreen(!inView);
      update();
    });
    observer.observe(video ?? hero);
    const unsubscribe = subscribePaused(update);
    addEventListener('load', onLoad);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      unsubscribe();
      removeEventListener('load', onLoad);
      document.removeEventListener('visibilitychange', update);
      // Also when the route is kept hidden for back navigation (React Activity).
      video?.pause();
    };
  }, []);

  return (
    <>
      <button
        ref={ref}
        type="button"
        data-hero-toggle=""
        data-paused={paused ? '' : undefined}
        data-offscreen={offscreen ? '' : undefined}
        aria-label={labels[paused ? 1 : 0]}
        onClick={() => {
          setPaused(!paused);
          setSaid(labels[paused ? 3 : 2]);
        }}
        className={'hero-motion-toggle on-media ' + className}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
          <path d={paused ? 'M4.5 2.6v10.8L13.2 8z' : 'M3.75 2.5h3v11h-3zm5.5 0h3v11h-3z'} />
        </svg>
      </button>
      {hydrated
        ? createPortal(
            <span role="status" className="sr-only">
              {said}
            </span>,
            document.body,
          )
        : null}
    </>
  );
}
