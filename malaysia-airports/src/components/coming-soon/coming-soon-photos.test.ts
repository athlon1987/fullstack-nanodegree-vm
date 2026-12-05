import { describe, expect, it } from 'vitest';
import { AIRPORTS } from '@/content';
import { AIRPORT_SECTION_IDS } from '@/components/shell/sections';
import { airportSections } from '@/components/shell/sections.server';
import { CLOSE_KM, ELSEWHERE_CARDS, NEAR_KM, airportsReadyFor, cardImageFor, comingSoonImage, elsewhereCardImage, nearbyPhotos, type PageSection } from './coming-soon-model';

/**
 * Polish 2 (critique round 10-2, item 4): the photograph of a coming-soon page is of the airport's
 * own place, or of a place close to it on its own side of the country, or the aviation photograph.
 * Before: Tioman opened all its pages on the Melaka River, Ipoh alternated the Cameron Highlands
 * with Perhentian coral bay (the other coast), Subang and Kuantan opened on Melaka.
 */
const PAGE_SECTIONS = AIRPORT_SECTION_IDS.filter((section): section is PageSection => section !== 'overview');
const comingSoon = (slug: string) => PAGE_SECTIONS.filter((section) => !airportSections(slug).includes(section));
const EAST = ['redang-beach', 'perhentian-coral-bay', 'kuantan-teluk-cempedak', 'tioman-beach'];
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

  // Polish 3 (critique round 10-3, issue 4), a deliberate change: Tioman opened on the aviation
  // photograph and now opens on its own beach; Kuantan opens on Teluk Cempedak (was Redang,
  // 225 km away), Alor Setar on Kedah rice fields (was the Cameron Highlands), and Pangkor, an
  // island, never on the highlands. Labuan keeps the aviation photograph.
  it('open Subang on Kuala Lumpur, Ipoh on the Cameron Highlands, Kuantan and Tioman on their own shores, Labuan on the aviation photograph', () => {
    for (const section of comingSoon('szb')) expect(['kl-petronas', 'petronas-skybridge'], section).toContain(comingSoonImage('szb', section).id);
    expect(new Set(comingSoon('szb').map((section) => comingSoonImage('szb', section).id)).size).toBe(2);
    for (const section of comingSoon('iph')) if (section !== 'shop-dine') expect(comingSoonImage('iph', section).id, section).toBe('cameron-highlands');
    for (const section of comingSoon('kua')) expect(comingSoonImage('kua', section).id, section).toBe('kuantan-teluk-cempedak');
    for (const section of comingSoon('tod')) expect(comingSoonImage('tod', section).id, section).toBe('tioman-beach');
    for (const section of comingSoon('aor')) if (section !== 'shop-dine') expect(comingSoonImage('aor', section).id, section).toBe('langkawi-paddy');
    for (const section of comingSoon('lbu')) {
      const image = comingSoonImage('lbu', section);
      if (image.subject === 'food') continue;
      expect(image.id, `lbu/${section}`).toBe('wing-window');
      expect(image.region, `lbu/${section}`).toBeUndefined();
    }
  });

  it('never open an island or coast airport on a highland, forest or rural photograph of another place', () => {
    for (const slug of ['pkg', 'rdn', 'tod', 'lbu', 'kua', 'tgg', 'kbr']) {
      for (const section of comingSoon(slug)) {
        const image = comingSoonImage(slug, section);
        if (image.region === undefined || image.near === slug) continue;
        expect(['highland', 'forest', 'rural'], `${slug}/${section}: ${image.id}`).not.toContain(image.setting);
      }
    }
    for (const section of comingSoon('pkg')) expect(comingSoonImage('pkg', section).id, section).not.toBe('cameron-highlands');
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
      for (const section of [undefined, ...PAGE_SECTIONS]) {
        const image = cardImageFor(airport.slug, section);
        if (image) expect(image.place, `${airport.slug}/${section}`).toBe(airport.slug);
      }
    }
    // Polish 3 (critique round 10-3, issue 2), a deliberate change: Kota Kinabalu's card was the
    // overcast terminal across the airfield; it is now Mount Kinabalu in the evening light.
    expect(cardImageFor('bki')?.id).toBe('mount-kinabalu');
  });

  // Polish 3 (critique round 10-3, issue 2): Penang's coconut stall showed under "Transport,
  // Parking" on 146 coming-soon pages and five hubs. It is now for shops and food only.
  it('choose the ready card by section: Penang shows its stall only for shops and food', () => {
    for (const section of PAGE_SECTIONS) {
      const id = cardImageFor('pen', section)?.id;
      if (section === 'shop-dine') expect(id).toBe('george-town-street');
      else expect(id, section).not.toBe('george-town-street');
    }
    for (const section of ['flights', 'transport', 'parking'] as const) expect(cardImageFor('pen', section)?.id, section).toBe('penang-bridge');
    expect(cardImageFor('pen')?.id).toBe('pen-terminal');
    // KLIA's card is never the flights hub's own hero (jets at Terminal 1) on that hub.
    expect(cardImageFor('kul', 'flights')?.id).not.toBe('aircraft-terminal-1');
  });
});

// Round 11 (page defects, item 2): KLIA's "Where this page is ready" card showed the same jets at
// Terminal 1 on 251 of the ~270 coming-soon pages per language; Kota Kinabalu's Mount Kinabalu on
// 169. Kapit's wharf opened 27 pages, six of Sibu's seven.
describe('coming-soon card and hero photographs (round 11)', () => {
  const pages = AIRPORTS.flatMap((airport) => comingSoon(airport.slug).map((section) => ({ slug: airport.slug, section })));

  it('turn each ready airport through its own photographs: none on more than a quarter of the pages', () => {
    const uses = new Map<string, number>();
    for (const { slug, section } of pages) {
      for (const other of airportsReadyFor(section, slug).slice(0, ELSEWHERE_CARDS)) {
        const image = elsewhereCardImage(slug, section, other.slug);
        if (!image) continue;
        expect(image.place, `${slug}/${section}: ${other.slug}`).toBe(other.slug);
        uses.set(image.id, (uses.get(image.id) ?? 0) + 1);
      }
    }
    expect(pages.length).toBeGreaterThan(250);
    for (const [id, count] of uses) expect(count / pages.length, id).toBeLessThanOrEqual(0.25);
    // KLIA's card is never one photograph: at least six of its own take turns.
    expect([...uses.keys()].filter((id) => /^(klia|aircraft)/.test(id)).length).toBeGreaterThanOrEqual(6);
  });

  // Polish 0 (critique 11-0, issue 6): the cards turn within a pool that fits the section.
  it('fit the section: shops and food never on the airfield, the tower or a jet; parking and transport on the terminal, its road or its rail link', () => {
    let shops = 0;
    let travel = 0;
    for (const { slug, section } of pages) {
      for (const other of airportsReadyFor(section, slug).slice(0, ELSEWHERE_CARDS)) {
        const image = elsewhereCardImage(slug, section, other.slug);
        if (!image || !['kul', 'pen'].includes(other.slug)) continue;
        if (section === 'shop-dine') {
          shops += 1;
          expect(['aircraft', 'airside'], `${slug}/${section}: ${image.id}`).not.toContain(image.subject);
          expect(image.id, `${slug}/${section}`).not.toMatch(/airfield|tower|aircraft/);
          // Penang's: the street stall or George Town, never the airport's runway side.
          if (other.slug === 'pen') expect(['george-town-street', 'george-town-blue-mansion']).toContain(image.id);
        }
        if (section === 'parking' || section === 'transport') {
          travel += 1;
          expect(['terminal', 'rail'].includes(image.subject ?? '') || image.id === 'penang-bridge', `${slug}/${section}: ${image.id}`).toBe(true);
          expect(image.id, `${slug}/${section}`).not.toMatch(/airfield|khoo|mansion/);
        }
      }
    }
    expect(shops).toBeGreaterThan(5);
    expect(travel).toBeGreaterThan(10);
  });

  it('never show one photograph twice on a page, and keep Penang\'s stall for shops and food', () => {
    for (const { slug, section } of pages) {
      const ids = [comingSoonImage(slug, section).id];
      for (const other of airportsReadyFor(section, slug).slice(0, ELSEWHERE_CARDS)) {
        const image = elsewhereCardImage(slug, section, other.slug);
        if (image) ids.push(image.id);
        if (other.slug === 'pen' && section !== 'shop-dine') expect(image?.id, `${slug}/${section}`).not.toBe('george-town-street');
      }
      expect(new Set(ids).size, `${slug}/${section}: ${ids.join(', ')}`).toBe(ids.length);
    }
  });

  it('spread the Sarawak interior: Sibu and Mukah no longer open nearly every page on the Kapit wharf', () => {
    const share = (slug: string, id: string) => comingSoon(slug).filter((section) => comingSoonImage(slug, section).id === id).length / comingSoon(slug).length;
    expect(share('sbw', 'kapit-wharf')).toBeLessThanOrEqual(0.5);
    expect(share('mkm', 'kapit-wharf')).toBeLessThanOrEqual(0.5);
    expect(comingSoon('mkm').map((section) => comingSoonImage('mkm', section).id)).toContain('niah-cave');
    for (const section of comingSoon('kpi')) expect(comingSoonImage('kpi', section).id, section).toBe('kapit-wharf');
    const wharf = pages.filter(({ slug, section }) => comingSoonImage(slug, section).id === 'kapit-wharf').length;
    expect(wharf / pages.length).toBeLessThanOrEqual(0.08);
  });
});
