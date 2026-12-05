import { describe, expect, it } from 'vitest';
import { AIRPORTS } from '@/content/airports';
import { CODE_PLACEMENTS, PANELS, codeBox, hubRoutes, labelPlacement, markerCircle, targetRadius } from './network-map';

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

  // Polish 3 (critique round 10-3, issue 3): the KUL to Penang and Langkawi arc ran 1 unit from
  // Pangkor's centre and the KUL to Kota Kinabalu out-leg 5 units from Kuantan's, so they read as
  // lines to Pangkor and Kuantan. 10 drawing units is 11 px or more on the peninsula at every
  // width the map is drawn (its panel is at least 288 px wide for 258 units) and 6.6 px or more on
  // Borneo, where the nearest line now passes 21 units from any marker.
  it('keeps every hub line at least 10 drawing units from every marker that is not one of its ends', () => {
    const quad = (d: string) => d.match(/-?[\d.]+/g)!.map(Number);
    for (const leg of hubRoutes()) {
      const [x0, y0, x1, y1, x2, y2] = quad(leg.d);
      const points = Array.from({ length: 401 }, (_, i) => {
        const t = i / 400;
        return [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y2];
      });
      for (const airport of AIRPORTS.filter((entry) => panelOf(entry.slug) === leg.panel && entry.slug !== leg.from && entry.slug !== leg.to)) {
        const marker = markerCircle(airport);
        const nearest = Math.min(...points.map(([px, py]) => Math.hypot(px - marker.x, py - marker.y)));
        expect(nearest, `${leg.route} (${leg.leg}) and ${airport.code}`).toBeGreaterThanOrEqual(10);
      }
    }
  });
});

// Polish 3 (critique round 10-3, issue 7): at 1024 px the directory drew only the gateway codes.
describe('network map codes at 1024 px (polish 3)', () => {
  it('shows most domestic codes at the larger size, each inside its panel and clear of markers and other codes', async () => {
    const { CODE_SIZE_AT_1024 } = await import('./network-map');
    const shown = AIRPORTS.filter((airport) => CODE_PLACEMENTS.get(airport.slug)?.placedMd);
    for (const airport of shown) expect(CODE_PLACEMENTS.get(airport.slug)?.placed, airport.slug).toBe(true);
    expect(shown.length).toBeGreaterThanOrEqual(16);
    const boxes = shown.map((airport) => ({ airport, box: codeBox(CODE_PLACEMENTS.get(airport.slug)!, airport.code, CODE_SIZE_AT_1024) }));
    for (const { airport, box } of boxes) {
      const panel = PANELS.find((entry) => entry.id === panelOf(airport.slug))!;
      expect(box[0], airport.slug).toBeGreaterThanOrEqual(0);
      expect(box[1], airport.slug).toBeGreaterThanOrEqual(0);
      expect(box[2], airport.slug).toBeLessThanOrEqual((panel.east - panel.west) * 46);
      expect(box[3], airport.slug).toBeLessThanOrEqual((panel.north - panel.south) * 46);
      for (const other of AIRPORTS.filter((entry) => panelOf(entry.slug) === panelOf(airport.slug))) {
        const marker = markerCircle(other);
        const nx = Math.min(Math.max(marker.x, box[0]), box[2]);
        const ny = Math.min(Math.max(marker.y, box[1]), box[3]);
        expect(Math.hypot(marker.x - nx, marker.y - ny), `${airport.code} and ${other.code}`).toBeGreaterThan(marker.r);
      }
      for (const other of boxes) {
        if (other.airport.slug === airport.slug || panelOf(other.airport.slug) !== panelOf(airport.slug)) continue;
        const apart = box[2] <= other.box[0] || other.box[2] <= box[0] || box[3] <= other.box[1] || other.box[3] <= box[1];
        expect(apart, `${airport.code} and ${other.airport.code}`).toBe(true);
      }
    }
  });
});
