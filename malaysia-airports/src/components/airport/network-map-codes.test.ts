import { describe, expect, it } from 'vitest';
import { AIRPORTS } from '@/content/airports';
import { CODE_PLACEMENTS, PANELS, codeBox, labelPlacement, markerCircle, targetRadius } from './network-map';

/**
 * Polish 2 (critique round 10-2, items 6 and 7): the codes of the domestic airports and STOLports
 * on the airports directory, and pointer targets that never overlap.
 */
const panelOf = (slug: string) => (AIRPORTS.find((airport) => airport.slug === slug)!.region === 'peninsular' ? 'peninsular' : 'borneo');

describe('network map codes (polish 2)', () => {
  const others = AIRPORTS.filter((airport) => airport.classification !== 'international');
  const placed = others.filter((airport) => CODE_PLACEMENTS.get(airport.slug)?.placed);

  it('has a place for every domestic airport and STOLport, and draws most of them', () => {
    for (const airport of others) expect(CODE_PLACEMENTS.get(airport.slug), airport.slug).toBeDefined();
    // Every domestic airport, and most STOLports (the Kelabit highlands are crowded).
    for (const airport of others.filter((entry) => entry.classification === 'domestic')) expect(CODE_PLACEMENTS.get(airport.slug)?.placed, airport.slug).toBe(true);
    expect(placed.length).toBeGreaterThanOrEqual(28);
  });

  it('keeps every drawn code inside its panel and clear of every marker and every other code', () => {
    const boxes = placed.map((airport) => ({ airport, box: codeBox(CODE_PLACEMENTS.get(airport.slug)!, airport.code) }));
    const gateways = AIRPORTS.filter((airport) => airport.classification === 'international').map((airport) => ({ airport, box: codeBox(labelPlacement(airport), airport.code, 10) }));
    for (const { airport, box } of boxes) {
      const panel = PANELS.find((entry) => entry.id === panelOf(airport.slug))!;
      const width = (panel.east - panel.west) * 46;
      const height = (panel.north - panel.south) * 46;
      expect(box[0], airport.slug).toBeGreaterThanOrEqual(0);
      expect(box[1], airport.slug).toBeGreaterThanOrEqual(0);
      expect(box[2], airport.slug).toBeLessThanOrEqual(width);
      expect(box[3], airport.slug).toBeLessThanOrEqual(height);
      for (const other of AIRPORTS.filter((entry) => panelOf(entry.slug) === panelOf(airport.slug))) {
        const marker = markerCircle(other);
        const nx = Math.min(Math.max(marker.x, box[0]), box[2]);
        const ny = Math.min(Math.max(marker.y, box[1]), box[3]);
        expect(Math.hypot(marker.x - nx, marker.y - ny), `${airport.code} and ${other.code}`).toBeGreaterThan(marker.r);
      }
      for (const other of [...boxes, ...gateways]) {
        if (other.airport.slug === airport.slug || panelOf(other.airport.slug) !== panelOf(airport.slug)) continue;
        const apart = box[2] <= other.box[0] || other.box[2] <= box[0] || box[3] <= other.box[1] || other.box[3] <= box[1];
        expect(apart, `${airport.code} and ${other.airport.code}`).toBe(true);
      }
    }
  });

  it('gives each marker a pointer target no wider than the space to its nearest neighbour', () => {
    for (const airport of AIRPORTS) {
      const own = markerCircle(airport);
      for (const other of AIRPORTS.filter((entry) => entry.slug !== airport.slug && panelOf(entry.slug) === panelOf(airport.slug))) {
        const circle = markerCircle(other);
        expect(targetRadius(airport) + targetRadius(other), `${airport.code} and ${other.code}`).toBeLessThanOrEqual(Math.hypot(circle.x - own.x, circle.y - own.y) + 1e-9);
      }
    }
  });
});
