/**
 * Round 11 (client request 2: "The homepage, main image need to be a motion rather than a still
 * frame. In fact do so for all key sites pages"): the clips behind the key pages' heroes, and which
 * key page moves how.
 *
 * Source: Wikimedia Commons, free licences only (the photo library's `ALLOWED_LICENCES`: CC0,
 * public domain, CC BY, CC BY-SA; never NC or ND). Each clip is a short part of the original,
 * trimmed to a loop (played forward and back with eased turns, or its seam cross-faded: `loop`), colour-graded like the photographs and re-encoded
 * twice: about 1280 px wide for screens from 768 px, and a 480 x 360 crop for the phone heroes' band (polish 0: about 340 kbps, 0.3 MB), each as
 * VP9 WebM and H.264 MP4 with no audio track. Round 12: a clip shown in the network pages' wider phone band
 * (`HeroClip phoneCrop={false}`) has a third rendition, `band`, so no phone downloads the desktop file. Its poster is the loop's first frame, graded the same
 * way and served through the image optimizer like a photograph (it is the page's LCP element).
 * Every clip is credited on `/[lang]/credits` with its author, licence, source and the changes.
 * Selection, rejected candidates and the encoding: `docs/design/photography.md`, "Video (round 11)".
 * `videos.test.ts` checks the files, sizes, licences, credits and the 15 MB budget.
 *
 * A key page without a suitable licensed clip gets a slow drift of its photograph instead
 * (`'drift'`): the Commons search (5 December 2026) found no usable footage of Penang, Kuching,
 * the KLIA Ekspres or KLIA's terminals and car parks, and the only Kota Kinabalu landing is filmed
 * through a turning propeller with titles over it. The clips: the home, "KLIA and rimba" (round 13:
 * the approach to KLIA cross-fading into a Malaysian rainforest canopy photograph and back); KLIA
 * and the Flights page, the approach to KLIA from a passenger window; Langkawi, Pantai Cenang.
 * `langkawi-coast` (Langkawi's bay at Kuah) was the home's clip until round 12 and is on no page now.
 */
import type { ImageId, ImageLicence, ImagePlace } from './images';

export interface VideoRendition {
  webm: `/video/${string}.webm`;
  mp4: `/video/${string}.mp4`;
  width: number;
  height: number;
}

export interface VideoCredit {
  /** The author as the Commons file credits them, without markup. */
  author: string;
  licence: ImageLicence;
  licenceUrl: string;
  /** The file page on Wikimedia Commons. */
  sourceUrl: string;
  /** What we changed (the credits page says it in the page's language). */
  modified: 'trimmed, colour-graded and re-encoded' | 'trimmed, cropped, colour-graded and re-encoded';
  /** The part of the original used, in seconds from its start. */
  segment: { start: number; end: number };
  /** The crop, in words, when there is one (the phone rendition's crop is not counted: it is a framing). */
  crop?: string;
}

export interface SiteVideo {
  id: string;
  /** From 768 px up. */
  desktop: VideoRendition;
  /** Below 768 px: cropped around `focal` to the phone heroes' band (about 4:3). */
  phone: VideoRendition;
  /**
   * Round 12 (critique 11-1, issue 5): below 768 px under the network pages' wider band (`HeroMedia
   * phoneBand`, 240 px tall, about 1.6:1 at 390 px and wider on larger phones): the whole frame at
   * 640 x 360, about 300 kbps. Being the poster's own shape, it is framed exactly like the poster at
   * every band width (a crop would zoom as the clip fades in). Required of every clip a hub page uses
   * (`videos.test.ts`); without it such a page would send phones the desktop file.
   */
  band?: VideoRendition;
  /** The loop's first frame, graded, at the desktop rendition's size. */
  poster: { src: `/video/${string}.jpg`; width: number; height: number; blurDataURL: string };
  /** Loop length in seconds. */
  duration: number;
  /**
   * Polish 0 (critique 11-0, issue 2): how the loop closes. `'boomerang'`: the segment plays forward
   * and back, easing to a stop over 0.6 s at each turn, so there is no seam to blend (the cross-fade
   * showed the two ends of a drone shot at once). Absent: the segment's end blended into its start.
   */
  loop?: 'boomerang';
  /**
   * Round 12 (critique 11-1, issue 2): a boomerang's turn, in seconds: the speed eases to a stop and
   * back along a raised cosine over this long at each end (0.6 s, linear, when absent). The loop lasts
   * twice the segment plus twice this.
   */
  turnEase?: number;
  /** What it shows, plainly (the poster's alt text where the picture is not decorative). */
  alt: { en: string; ms: string };
  /** The point kept in view when the frame is cropped (as the photo library's), 0 to 1. */
  focal: { x: number; y: number };
  /**
   * Polish 0 (critique 11-0, issue 3): a still zoom of poster and clip together in the phone band
   * (below 768 px), about `origin` (a CSS transform origin), to keep something out of the band.
   */
  phoneZoom?: { scale: number; origin: string };
  /**
   * Round 13 (client request: the home's motion as "KLIA and rimba"): a library photograph
   * (`src/content/images.ts`) the loop cross-fades into and back out of, drifting slowly while it
   * shows. It is credited as a photograph (hero credit line and `/credits`) as well as in the clip's
   * own credit. `seconds`: how long it shows in each loop, the two cross-fades included.
   */
  still?: { image: ImageId; seconds: number };
  place: ImagePlace;
  credit: VideoCredit;
}

const DATA = {
  // Round 13: the home, "KLIA and rimba" ("the airport in the forest, the forest in the airport"):
  // all 8 s of the round-12 `klia-approach` loop, then a 2 s cross-fade into the Endau-Rompin
  // rainforest canopy (`endau-rompin-canopy`, graded like the set and drifting about 40 by 30 px),
  // 3.9 s of canopy and a 2 s cross-fade back into the landing: 356 frames at 29.97 fps, one loop
  // with no seam. Rendered in docs/design/photography.md's "Round 13" from the round-12 KLIA files.
  'klia-rimba': {
    desktop: { webm: '/video/klia-rimba.webm', mp4: '/video/klia-rimba.mp4', width: 1280, height: 720 },
    phone: { webm: '/video/klia-rimba-phone.webm', mp4: '/video/klia-rimba-phone.mp4', width: 480, height: 360 },
    poster: { src: '/video/klia-rimba.jpg', width: 1280, height: 720, blurDataURL: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAJABADASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAABAAG/8QAIhAAAQMDAwUAAAAAAAAAAAAAAgABAwQFEhEhUTI0cnPB/8QAFQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAXEQEBAQEAAAAAAAAAAAAAAAABAAIh/9oADAMBAAIRAxEAPwClu7iG0h58O6TaZqi4DIY1EOMb6GBu+TcLOVXdyeSbZ+mt9AfUGmgO3//Z' },
    duration: 11.9,
    still: { image: 'endau-rompin-canopy', seconds: 7.9 },
    alt: {
      en: 'Oil palm plantations, a solar farm and a river pass below an aircraft wing on the approach to Kuala Lumpur International Airport, then the view fades into the rainforest canopy of Endau-Rompin National Park',
      ms: 'Ladang kelapa sawit, ladang solar dan sebatang sungai di bawah sayap pesawat ketika menghampiri Lapangan Terbang Antarabangsa Kuala Lumpur, kemudian pemandangan beralih perlahan ke kanopi hutan hujan Taman Negara Endau-Rompin',
    },
    focal: { x: 0.3, y: 0.5 },
    // As `klia-approach`: the airline's winglet logo stays out of the phone band.
    phoneZoom: { scale: 1.25, origin: '0% 100%' },
    place: 'my',
    credit: {
      author: 'Meandkancil2020',
      licence: 'CC BY-SA 4.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Air-Asia-X-Airbus-A330-300-Smooth-Landing-at-Kuala-Lumpur-Airport.ogv',
      modified: 'trimmed, cropped, colour-graded and re-encoded',
      segment: { start: 32, end: 41 },
      crop: 'The top 8 % of the frame removed (the tip of the airline’s winglet), keeping 16:9 (786 of the 854 pixels across); then cross-faded into and out of a photograph of the rainforest canopy (credited under Photographs).',
    },
  },
  // Round 11 to 12: the home. Langkawi from a drone: the bay at Kuah, its beach and the town under
  // the hills. Round 13: on no page (the home moved to `klia-rimba`); kept for a Langkawi page.
  'langkawi-coast': {
    desktop: { webm: '/video/langkawi-coast.webm', mp4: '/video/langkawi-coast.mp4', width: 1280, height: 720 },
    phone: { webm: '/video/langkawi-coast-phone.webm', mp4: '/video/langkawi-coast-phone.mp4', width: 480, height: 360 },
    poster: { src: '/video/langkawi-coast.jpg', width: 1280, height: 720, blurDataURL: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAJABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAwT/xAAcEAACAgMBAQAAAAAAAAAAAAABAgARAwQxMlL/xAAVAQEBAAAAAAAAAAAAAAAAAAAAA//EABkRAAIDAQAAAAAAAAAAAAAAAAABAgMhEv/aAAwDAQACEQMRAD8AkJUJaFge9NmTvt7CgqHyqt/RqPh4IO57SJNrURrl1jP/2Q==' },
    // Round 12 (critique 11-1, issue 2): re-cut from the Commons original. The stretch after the yaw
    // (1:39.85 to 1:41.88: one slow, steady drift), re-timed to an even speed and played back and
    // forth with 1.6 s eased turns (was 1:38.5 to 1:42 with 0.6 s turns, 8.1 s).
    duration: 7.3,
    loop: 'boomerang',
    turnEase: 1.6,
    alt: {
      en: 'A drone flies over the bay at Kuah, Langkawi: turquoise sea, a curved beach, the town and the forested hills behind it',
      ms: 'Dron terbang di atas teluk di Kuah, Langkawi: laut biru kehijauan, pantai yang melengkung, pekan dan bukit berhutan di belakangnya',
    },
    focal: { x: 0.6, y: 0.5 },
    place: 'my',
    credit: {
      author: 'Tommy Creation',
      licence: 'CC BY 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by/3.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:DJI_Phantom_3_Pro_-_Langkawi_,Malaysia.webm',
      modified: 'trimmed, cropped, colour-graded and re-encoded',
      segment: { start: 99.85, end: 101.88 },
      crop: 'The letterbox bars removed and the frame cut to 16:9 around the bay (1,451 of the 1,920 pixels across).',
    },
  },
  // Langkawi's overview: Pantai Cenang, the beach beside the airport's runway, with its resorts.
  'langkawi-cenang': {
    desktop: { webm: '/video/langkawi-cenang.webm', mp4: '/video/langkawi-cenang.mp4', width: 1280, height: 720 },
    phone: { webm: '/video/langkawi-cenang-phone.webm', mp4: '/video/langkawi-cenang-phone.mp4', width: 480, height: 360 },
    poster: { src: '/video/langkawi-cenang.jpg', width: 1280, height: 720, blurDataURL: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAJABADASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAABgQF/8QAIBAAAQQCAQUAAAAAAAAAAAAAAQACAxEEBSEyMzZxgv/EABUBAQEAAAAAAAAAAAAAAAAAAAEC/8QAGBEBAAMBAAAAAAAAAAAAAAAAAQACESH/2gAMAwEAAhEDEQA/ALtrs5oMKKfH6XktcTzRR85k08pLpCSRd3XC1s3x77CPQdxvoos9k0NCf//Z' },
    duration: 7.1,
    loop: 'boomerang',
    alt: {
      en: 'A drone glides along Pantai Cenang, Langkawi: white sand, shallow turquoise water and red-roofed resorts among the palms',
      ms: 'Dron meluncur di sepanjang Pantai Cenang, Langkawi: pasir putih, air cetek biru kehijauan dan resort berbumbung merah di celah pokok kelapa',
    },
    focal: { x: 0.35, y: 0.5 },
    place: 'lgk',
    credit: {
      author: 'Tommy Creation',
      licence: 'CC BY 3.0',
      licenceUrl: 'https://creativecommons.org/licenses/by/3.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:DJI_Phantom_3_Pro_-_Langkawi_,Malaysia.webm',
      modified: 'trimmed, cropped, colour-graded and re-encoded',
      segment: { start: 126.7, end: 129.7 },
      crop: 'The letterbox bars removed and the frame cut to 16:9 along the beach (1,451 of the 1,920 pixels across).',
    },
  },
  // KLIA's overview and the Flights network page: the approach to KLIA from a passenger window.
  'klia-approach': {
    desktop: { webm: '/video/klia-approach.webm', mp4: '/video/klia-approach.mp4', width: 1280, height: 720 },
    phone: { webm: '/video/klia-approach-phone.webm', mp4: '/video/klia-approach-phone.mp4', width: 480, height: 360 },
    // Round 12: the Flights network page's phone band (was the 1280 px desktop file, 808 KB).
    band: { webm: '/video/klia-approach-band.webm', mp4: '/video/klia-approach-band.mp4', width: 640, height: 360 },
    poster: { src: '/video/klia-approach.jpg', width: 1280, height: 720, blurDataURL: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAJABADASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAABAEG/8QAJRAAAgEBBQkAAAAAAAAAAAAAAQIDAAQFERIxExQyMzRyc7HB/8QAFQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEQEBAQAAAAAAAAAAAAAAAAABAAL/2gAMAwEAAhEDEQA/AJHepdsoLFiNS1IuiWS3mVt8VNnxRuuOIOhrPwcufs+0ixdPP4B7NBpaAv/Z' },
    duration: 8,
    alt: {
      en: 'Oil palm plantations, a solar farm and a river pass below an aircraft wing and engine on the approach to Kuala Lumpur International Airport',
      ms: 'Ladang kelapa sawit, ladang solar dan sebatang sungai di bawah sayap dan enjin pesawat ketika menghampiri Lapangan Terbang Antarabangsa Kuala Lumpur',
    },
    focal: { x: 0.3, y: 0.5 },
    // Polish 0: the airline's winglet logo sits in the top 90 px, right of centre: zoomed 1.25 from
    // the bottom-left corner, the phone band ends below it (an operator's page stays airline-neutral).
    phoneZoom: { scale: 1.25, origin: '0% 100%' },
    place: 'kul',
    credit: {
      author: 'Meandkancil2020',
      licence: 'CC BY-SA 4.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Air-Asia-X-Airbus-A330-300-Smooth-Landing-at-Kuala-Lumpur-Airport.ogv',
      modified: 'trimmed, cropped, colour-graded and re-encoded',
      segment: { start: 32, end: 41 },
      // Round 12 (critique 11-1, issue 10): re-cut from the 854 px Commons transcode, the top cut away
      // so the airline's winglet tip stays above the hero at 1440 x 900 and 1920 x 1080.
      crop: 'The top 8 % of the frame removed (the tip of the airline’s winglet), keeping 16:9 (786 of the 854 pixels across).',
    },
  },
} satisfies Record<string, Omit<SiteVideo, 'id'>>;

export type VideoId = keyof typeof DATA;

export const VIDEOS = Object.fromEntries(Object.entries(DATA as Record<string, Omit<SiteVideo, 'id'>>).map(([id, video]) => [id, { id, ...video }])) as Record<VideoId, SiteVideo>;

export const ALL_VIDEOS: readonly SiteVideo[] = Object.values(VIDEOS);

/**
 * The key pages (client request 2) and how each one's hero moves. The corporate home moves too: a
 * large `PageHero` with a photograph (the corporate home and the guides hub) always drifts.
 */
export type HeroMotionKey =
  | 'home'
  | 'airport:kul'
  | 'airport:pen'
  | 'airport:lgk'
  | 'airport:bki'
  | 'airport:kch'
  | 'transport:kul'
  | 'hub:flights'
  | 'hub:facilities'
  | 'hub:map'
  | 'hub:lounges'
  | 'hub:shop-dine'
  | 'hub:transport'
  | 'hub:parking';

export const HERO_MOTION: Readonly<Record<HeroMotionKey, VideoId | 'drift'>> = {
  home: 'klia-rimba',
  'airport:kul': 'klia-approach',
  'airport:pen': 'drift',
  'airport:lgk': 'langkawi-cenang',
  'airport:bki': 'drift',
  'airport:kch': 'drift',
  'transport:kul': 'drift',
  'hub:flights': 'klia-approach',
  'hub:facilities': 'drift',
  'hub:map': 'drift',
  'hub:lounges': 'drift',
  'hub:shop-dine': 'drift',
  'hub:transport': 'drift',
  'hub:parking': 'drift',
};

/** How a key page's hero moves: `{ video }` with its clip, `{}` for the photograph's drift; `undefined` for any other page. */
export function heroMotionFor(key: string): { video?: SiteVideo } | undefined {
  const motion = (HERO_MOTION as Partial<Record<string, VideoId | 'drift'>>)[key];
  if (motion === undefined) return undefined;
  return motion === 'drift' ? {} : { video: VIDEOS[motion] };
}

/** The key page of an airport overview, or `undefined` for an airport whose overview is not a key page. */
export function airportMotionFor(slug: string): { video?: SiteVideo } | undefined {
  return heroMotionFor(`airport:${slug.toLowerCase()}`);
}
