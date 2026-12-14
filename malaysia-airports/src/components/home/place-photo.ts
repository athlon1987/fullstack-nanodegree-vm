import { ALL_IMAGES, HOME_HERO_IMAGES, type SiteImage } from '@/content/images';

/**
 * Deep, place-coloured grounds for an airport tile while the photo library has no picture of the
 * place (Subang today): dusk over the strait (Penang), dawn on the mountain (Kota Kinabalu),
 * rainforest (Kuching), the Andaman sea (Langkawi), and the brand's midnight for the Kuala Lumpur
 * gateways. Words never sit on these directly: the tile has its own scrim.
 */
export const PLACE_GROUNDS: Readonly<Record<string, string>> = {
  kul: 'linear-gradient(165deg, #070c22 0%, #1b2a63 58%, #8a6a35 100%)',
  szb: 'linear-gradient(165deg, #0b1428 0%, #26395a 55%, #5d7591 100%)',
  pen: 'linear-gradient(172deg, #0b1838 0%, #234a70 50%, #c27c4b 100%)',
  bki: 'linear-gradient(172deg, #121538 0%, #4b3668 52%, #d48c5e 100%)',
  kch: 'linear-gradient(172deg, #041a17 0%, #0f4537 55%, #4a8a5c 100%)',
  lgk: 'linear-gradient(172deg, #03213a 0%, #0a5670 55%, #2c9f9d 100%)',
};

/** Photographs a place tile prefers, best first (ids from the library; the rest follow in library order). */
const PLACE_PREFERENCE: Readonly<Partial<Record<string, readonly string[]>>> = {
  kul: ['klia-t1-aerial', 'klia-t1-airfield'],
  // The terminal across the airfield with the mountains behind (the terminal front has a name
  // board that a tile crop cuts mid-word).
  bki: ['mount-kinabalu', 'bki-airfield'],
};

/**
 * A photograph of the place from the library (moved from round 14's destination card): never
 * another place's, never the generic Malaysia fallback (a tile named Penang shows Penang), and, for
 * KLIA, an outside view of the terminal (an interior close-up reads as texture at tile size). Never
 * the home hero's own photograph either.
 */
export function placePhoto(slug: string): SiteImage | undefined {
  const hero = HOME_HERO_IMAGES[0];
  const candidates = ALL_IMAGES.filter((image) => image.place === slug && (slug !== 'kul' || image.subject === 'terminal' || image.subject === 'interior'));
  const preferred = PLACE_PREFERENCE[slug] ?? [];
  const ranked = [...preferred.flatMap((id) => candidates.filter((image) => image.id === id)), ...candidates];
  return ranked.find((image) => image.id !== hero) ?? ranked[0];
}
