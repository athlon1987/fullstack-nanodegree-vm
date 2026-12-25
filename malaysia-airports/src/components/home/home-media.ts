import type { ImageId } from '@/content/images';
import type { VideoId } from '@/content/videos';

/** Round 16: the photographs the home's panels show, by manifest id (`apple-home.tsx`). */
export const HOME_PANEL_IMAGES = ['klia-t1-canopy', 'klia-ekspres', 'nasi-lemak', 'klia-t1-roof', 'pen-terminal'] as const satisfies readonly ImageId[];

/**
 * Every photograph the home renders, by manifest id, for the end-of-page credits line (HO-8, D-4)
 * and for `/credits`, which builds its `#for-home` group from this same rule (HO-T8). Its own
 * module, so `/credits` never imports the home's components.
 */
export function homeMediaIds(): (ImageId | VideoId)[] {
  return [...HOME_PANEL_IMAGES];
}
