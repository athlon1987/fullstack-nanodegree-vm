import { lang as routeLang } from 'next/root-params';
import { getT, toLang } from '@/lib/i18n';
import { HeroMotionToggle } from './hero-motion-toggle';

/**
 * Round 11 (client request 2): the moving hero's two server-side pieces. Every key page's hero
 * picture drifts slowly (`.hero-drift`: a 26 s push and drift, transform only, where motion is
 * allowed); where the page has a licensed clip (`src/content/videos.ts`), the clip plays over its
 * poster inside the same drifting layer once the page has loaded (`HeroClip`, played by the
 * button). The hero's root carries `data-hero-motion` ("video" or "drift"), and
 * `HeroMotionControl` is its Pause/Play button. Design rules: `docs/design/design-system.md` 7.8; the log: `docs/qa/fixes/round11.md`,
 * "Hero motion".
 */

export { HeroClip, HeroDrift } from './hero-motion-layers';

/**
 * The Pause/Play button with its names in the page's language (root params, so any server
 * hero can place it without being passed the language). Position it with `className`.
 */
export async function HeroMotionControl({ video, className }: { video: boolean; className: string }) {
  const t = getT(toLang(await routeLang()));
  const labels = video
    ? ([t('heroMotion.pauseVideo'), t('heroMotion.playVideo'), t('heroMotion.videoPaused'), t('heroMotion.videoPlaying')] as const)
    : ([t('heroMotion.pauseMotion'), t('heroMotion.playMotion'), t('heroMotion.motionPaused'), t('heroMotion.motionPlaying')] as const);
  return <HeroMotionToggle labels={labels} className={className} />;
}
