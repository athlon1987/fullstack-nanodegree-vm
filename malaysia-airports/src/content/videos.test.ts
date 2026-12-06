import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALLOWED_LICENCES, IMAGES } from './images';
import { ALL_VIDEOS, HERO_MOTION, VIDEOS, heroMotionFor, type HeroMotionKey } from './videos';

/**
 * Round 11 (client request 2): the key pages' hero clips (docs/qa/fixes/round11.md, "Hero motion";
 * docs/design/photography.md, "Video (round 11)").
 */
const PUBLIC = join(__dirname, '..', '..', 'public');
const MB = 1024 * 1024;
/** The whole of public/video (clips and posters): at most 15 MB. */
const VIDEO_BUDGET = 15 * MB;

function filesUnder(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? filesUnder(join(dir, entry.name)) : [join(dir, entry.name)]));
}

/** Width and height from a JPEG's start-of-frame marker. */
function jpegSize(path: string): { width: number; height: number } {
  const bytes = readFileSync(path);
  let offset = 2;
  while (offset < bytes.length) {
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
    offset += 2 + length;
  }
  throw new Error(`no frame header in ${path}`);
}

describe('hero clips', () => {
  it('every key page moves, and every clip it names exists', () => {
    const keys: HeroMotionKey[] = ['home', 'airport:kul', 'airport:pen', 'airport:lgk', 'airport:bki', 'airport:kch', 'transport:kul', 'hub:flights', 'hub:facilities', 'hub:map', 'hub:lounges', 'hub:shop-dine', 'hub:transport', 'hub:parking'];
    expect(Object.keys(HERO_MOTION).sort()).toEqual([...keys].sort());
    for (const key of keys) expect(heroMotionFor(key), key).toBeDefined();
    for (const motion of Object.values(HERO_MOTION)) if (motion !== 'drift') expect(VIDEOS[motion], motion).toBeDefined();
    // Any other page: no motion.
    expect(heroMotionFor('airport:szb')).toBeUndefined();
    expect(heroMotionFor('hub:nope')).toBeUndefined();
  });

  it('every clip and poster is in public/video, the sizes match, and the folder is within 15 MB', () => {
    for (const video of ALL_VIDEOS) {
      for (const file of [video.desktop.webm, video.desktop.mp4, video.phone.webm, video.phone.mp4, video.poster.src, ...(video.band ? [video.band.webm, video.band.mp4] : [])]) {
        expect(existsSync(join(PUBLIC, file)), `${video.id}: ${file}`).toBe(true);
      }
      expect(jpegSize(join(PUBLIC, video.poster.src)), video.id).toEqual({ width: video.poster.width, height: video.poster.height });
      expect(video.poster.width, video.id).toBe(video.desktop.width);
      // Desktop about 1280 wide, at most 2.5 MB a file; the phone crop under 1 MB a file.
      expect(video.desktop.width).toBeGreaterThanOrEqual(1280);
      for (const file of [video.desktop.webm, video.desktop.mp4]) expect(statSync(join(PUBLIC, file)).size, file).toBeLessThanOrEqual(2.5 * MB);
      for (const file of [video.phone.webm, video.phone.mp4]) expect(statSync(join(PUBLIC, file)).size, file).toBeLessThan(1 * MB);
      expect(video.phone.width / video.phone.height).toBeCloseTo(4 / 3, 1);
      // Round 12 (critique 11-1, issue 5): the network pages' band rendition is the whole frame (the
      // poster's shape), at most 720 px wide and under 0.4 MB a file.
      if (video.band) {
        expect(video.band.width, video.id).toBeLessThanOrEqual(720);
        expect(video.band.width / video.band.height, video.id).toBeCloseTo(video.desktop.width / video.desktop.height, 2);
        for (const file of [video.band.webm, video.band.mp4]) expect(statSync(join(PUBLIC, file)).size, file).toBeLessThan(0.4 * MB);
      }
      expect(video.poster.blurDataURL).toMatch(/^data:image\/jpeg;base64,/);
      expect(video.duration).toBeGreaterThanOrEqual(6);
      expect(video.duration).toBeLessThanOrEqual(12);
    }
    const total = filesUnder(join(PUBLIC, 'video')).reduce((sum, file) => sum + statSync(file).size, 0);
    expect(total).toBeLessThanOrEqual(VIDEO_BUDGET);
  });

  it('no clip file has a sound track', () => {
    for (const video of ALL_VIDEOS) {
      for (const file of [video.desktop.mp4, video.phone.mp4, ...(video.band ? [video.band.mp4] : [])]) {
        // An MP4 sound track has a handler box of type "soun".
        expect(readFileSync(join(PUBLIC, file)).includes(Buffer.from('soun')), file).toBe(false);
      }
      for (const file of [video.desktop.webm, video.phone.webm, ...(video.band ? [video.band.webm] : [])]) {
        const bytes = readFileSync(join(PUBLIC, file));
        // A WebM sound track names its codec (Opus or Vorbis).
        expect(bytes.includes(Buffer.from('A_OPUS')) || bytes.includes(Buffer.from('A_VORBIS')), file).toBe(false);
      }
    }
  });

  it('every clip is credited: an accepted licence, the author, the Commons file page and the part used', () => {
    for (const video of ALL_VIDEOS) {
      const { credit } = video;
      expect(ALLOWED_LICENCES, video.id).toContain(credit.licence);
      expect(credit.licence).not.toMatch(/NC|ND/);
      expect(credit.author.trim(), video.id).not.toBe('');
      expect(credit.licenceUrl, video.id).toMatch(/^https:\/\/creativecommons\.org\/.+\/$/);
      expect(credit.sourceUrl, video.id).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(credit.modified).toMatch(/^trimmed, (cropped, )?colour-graded and re-encoded$/);
      // Polish 0 (critique 11-0, issue 2): a boomerang loop plays its segment forward and back,
      // easing to a stop at each turn (0.6 s; round 12: `turnEase` where set, 1.6 s on the home's
      // clip), so it lasts twice the segment plus twice the turn; any other loop is at most as long
      // as its segment.
      if (video.loop === 'boomerang') expect(Math.abs(2 * (credit.segment.end - credit.segment.start + (video.turnEase ?? 0.6)) - video.duration), video.id).toBeLessThanOrEqual(0.2);
      // Round 13 ("KLIA and rimba"): a loop with a photograph (`still`) shows the segment and the
      // photograph, which overlap by the two cross-fades, so the two together cover the loop and the
      // photograph shows for less than the loop; the photograph is a credited library photograph.
      else if (video.still) {
        expect(IMAGES[video.still.image], video.id).toBeDefined();
        expect(video.still.seconds, video.id).toBeLessThan(video.duration);
        expect(credit.segment.end - credit.segment.start + video.still.seconds, video.id).toBeGreaterThanOrEqual(video.duration);
        expect(credit.crop ?? '', video.id).toMatch(/photograph/);
      } else expect(credit.segment.end - credit.segment.start, video.id).toBeGreaterThanOrEqual(video.duration);
      expect(video.alt.en.trim()).not.toBe('');
      expect(video.alt.ms.trim()).not.toBe('');
      expect(video.alt.ms).not.toBe(video.alt.en);
    }
  });

  it('every clip shown in a phone band wider than its crop has a band rendition, and the pages with a clip are the ones the motion e2e covers', () => {
    // Round 12 (critique 11-1, issue 5): the hub pages' heroes (`HeroMedia phoneBand`, `HeroClip
    // phoneCrop={false}`) take the band rendition below 768 px; without one, a phone would get the
    // desktop file. e2e/motion-round11.spec.ts checks every page below with a clip ("no phone page
    // requests a video file wider than 720 px"): a new clip on another key page belongs there too.
    const withClip = (Object.keys(HERO_MOTION) as HeroMotionKey[]).filter((key) => HERO_MOTION[key] !== 'drift');
    expect(withClip.sort()).toEqual(['airport:kul', 'airport:lgk', 'home', 'hub:flights']);
    for (const key of withClip.filter((k) => k.startsWith('hub:'))) expect(heroMotionFor(key)?.video?.band, key).toBeDefined();
  });
});
