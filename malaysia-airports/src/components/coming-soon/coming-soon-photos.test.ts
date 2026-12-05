import { describe, expect, it } from 'vitest';
import { AIRPORTS } from '@/content';
import { AIRPORT_SECTION_IDS } from '@/components/shell/sections';
import { airportSections } from '@/components/shell/sections.server';
import { CLOSE_KM, NEAR_KM, cardImageFor, comingSoonImage, nearbyPhotos, type PageSection } from './coming-soon-model';

/**
 * Polish 2 (critique round 10-2, item 4): the photograph of a coming-soon page is of the airport's
 * own place, or of a place close to it on its own side of the country, or the aviation photograph.
 * Before: Tioman opened all its pages on the Melaka River, Ipoh alternated the Cameron Highlands
 * with Perhentian coral bay (the other coast), Subang and Kuantan opened on Melaka.
 */
const PAGE_SECTIONS = AIRPORT_SECTION_IDS.filter((section): section is PageSection => section !== 'overview');
const comingSoon = (slug: string) => PAGE_SECTIONS.filter((section) => !airportSections(slug).includes(section));
const EAST = ['redang-beach', 'perhentian-coral-bay'];
const WEST = ['melaka-river', 'cameron-highlands', 'kl-petronas', 'petronas-skybridge'];

const rad = (deg: number) => (deg * Math.PI) / 180;
const km = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) =>
  6371 * 2 * Math.asin(Math.sqrt(Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2));

describe('coming-soon photographs (polish 2)', () => {
  it('never cross the peninsula: east-coast airports on the east coast, the others on the west', () => {
    for (const slug of ['kbr', 'tgg', 'kua', 'rdn', 'tod']) {
      for (const section of comingSoon(slug)) expect(WEST, `${slug}/${section}`).not.toContain(comingSoonImage(slug, section).id);
    }
    for (const slug of ['szb', 'aor', 'iph', 'mkz', 'pkg']) {
      for (const section of comingSoon(slug)) expect(EAST, `${slug}/${section}`).not.toContain(comingSoonImage(slug, section).id);
    }
  });

  it('open Subang on Kuala Lumpur, Ipoh on the Cameron Highlands, Tioman and Labuan on the aviation photograph', () => {
    for (const section of comingSoon('szb')) expect(['kl-petronas', 'petronas-skybridge'], section).toContain(comingSoonImage('szb', section).id);
    expect(new Set(comingSoon('szb').map((section) => comingSoonImage('szb', section).id)).size).toBe(2);
    for (const section of comingSoon('iph')) if (section !== 'shop-dine') expect(comingSoonImage('iph', section).id, section).toBe('cameron-highlands');
    for (const slug of ['tod', 'lbu']) {
      for (const section of comingSoon(slug)) {
        const image = comingSoonImage(slug, section);
        if (image.subject === 'food') continue;
        expect(image.id, `${slug}/${section}`).toBe('wing-window');
        expect(image.region, `${slug}/${section}`).toBeUndefined();
      }
    }
  });

  it('use the photographs of the airport own place alone where it has some, else places within CLOSE_KM, else the one nearest', () => {
    for (const airport of AIRPORTS) {
      const near = nearbyPhotos(airport.slug);
      expect(near.length, airport.slug).toBeLessThanOrEqual(2);
      if (near.some((image) => image.near === airport.slug)) {
        expect(near.every((image) => image.near === airport.slug), airport.slug).toBe(true);
        continue;
      }
      const distances = near.map((image) => km(airport.coordinates, image.at!));
      for (const distance of distances) expect(distance, airport.slug).toBeLessThanOrEqual(NEAR_KM);
      if (distances.some((distance) => distance > CLOSE_KM)) expect(near.length, airport.slug).toBe(1);
    }
  });

  it('give the ready cards a photograph of the airport own place, never another airport', () => {
    for (const airport of AIRPORTS) {
      const image = cardImageFor(airport.slug);
      if (image) expect(image.place, airport.slug).toBe(airport.slug);
    }
    expect(cardImageFor('bki')?.id).toBe('bki-airfield');
  });
});
