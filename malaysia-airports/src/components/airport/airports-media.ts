import { AIRPORTS } from '@/content/airports';
import { AIRPORT_HERO_IMAGES, DIRECTORY_IMAGES, type ImageId } from '@/content/images';

/**
 * The photographs All 39 airports renders (spec 3.13): one for each international airport that has
 * its own (never the Malaysia fallback); the domestic airports and STOLports are rows without one.
 *
 * Its own module since integration (I1, stream C's request): `/airports` draws its photo tiles and
 * credits line from it, and `/credits` its `#for-airports` group, so the two cannot drift (HO-T8).
 */
export function airportsPhotoIds(): { slug: string; id: ImageId }[] {
  return AIRPORTS.filter((airport) => airport.classification === 'international').flatMap((airport) => {
    const id = DIRECTORY_IMAGES[airport.slug] ?? AIRPORT_HERO_IMAGES[airport.slug]?.[0];
    return id === undefined ? [] : [{ slug: airport.slug, id }];
  });
}
