import { FEATURED_AIRPORT_SLUGS } from '@/content/airports';
import { IMAGES, type ImageId, type SiteImage } from '@/content/images';
import { heroMotionFor, type VideoId } from '@/content/videos';
import { placePhoto } from './place-photo';

/**
 * Every photograph and video the home renders, by manifest id, for the end-of-page credits line
 * (HO-8, D-4): the hero's clip (which brings the rainforest photograph it cross-fades into) and the
 * six airport tiles' photographs. With more than two credited assets the line reads "Photo credits
 * for this page ›" (`/credits#for-home`).
 *
 * Its own module since integration (I1, stream C's request): `/credits` builds its `#for-home` group
 * from this same rule, so a change to the home can never leave its group behind (HO-T8).
 */
export function homeMediaIds(): (ImageId | VideoId)[] {
  const video = heroMotionFor('home')?.video;
  const photos = FEATURED_AIRPORT_SLUGS.flatMap((slug) => {
    const photo: SiteImage | undefined = placePhoto(slug);
    return photo && Object.prototype.hasOwnProperty.call(IMAGES, photo.id) ? [photo.id as ImageId] : [];
  });
  return [...(video ? [video.id as VideoId] : []), ...photos];
}
