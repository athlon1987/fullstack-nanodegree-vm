'use client';

import { useSyncExternalStore, type CSSProperties } from 'react';
import type { SiteVideo } from '@/content/videos';
import { HeroClip } from '@/components/ui/hero-motion-layers';
import { HeroMotionToggle, type HeroMotionLabels } from '@/components/ui/hero-motion-toggle';
import { homeVideoAllowed, homeVideoServerSnapshot, subscribeHomeVideo } from './hero-video-gate';

const useHomeVideo = () => useSyncExternalStore(subscribeHomeVideo, homeVideoAllowed, homeVideoServerSnapshot);

/**
 * Round 15 (spec 3.2 block 1, D-3): the home hero's clip, over its poster. Rendered only in the
 * browser, at 48rem and wider, and never under either reduced-motion source (`hero-video-gate.ts`):
 * phones keep the still photograph, so the page has no `<video>` there (BU-T11). Once mounted, the
 * round-11 rules decide when the file is attached and played (`HeroMotionToggle`: after load, in
 * view, the tab visible, not paused, no Save-Data or 2G).
 */
export function HomeHeroClip({ video, style, className }: { video: SiteVideo; style?: CSSProperties; className?: string }) {
  const allowed = useHomeVideo();
  return allowed ? <HeroClip video={video} style={style} className={className} /> : null;
}

/**
 * The clip's Pause/Play button (WCAG 2.2.2), the hero's first control, top right as in the mockup.
 * It exists exactly when the clip does (the same store, so both mount in the same commit and the
 * button's effect finds the clip).
 */
export function HomeHeroPause({ labels, className }: { labels: HeroMotionLabels; className: string }) {
  const allowed = useHomeVideo();
  return allowed ? <HeroMotionToggle labels={labels} className={className} /> : null;
}
