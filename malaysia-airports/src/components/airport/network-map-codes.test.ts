import { describe, expect, it } from 'vitest';
import { AIRPORTS } from '@/content/airports';
import {
  BANDS,
  CODE_PLACEMENTS,
  PANELS,
  bandsOf,
  clearOfMarkers,
  codeBoxAt,
  growAt,
  hubRoutes,
  labelPlacement,
  labelSizeAt,
  markerCircle,
  targetCell,
  targetRadius,
  textBox,
} from './network-map';

/**
 * Polish 2 (critique round 10-2, items 6 and 7): the codes of the domestic airports and STOLports,
 * and pointer targets that never overlap. Round 11 (docs/qa/fixes/round11.md, "Map and network
 * pages"): codes are placed and checked at every width band a panel is drawn at (`BANDS`), on
 * every map (the directory, the network pages, the home), and the pointer links are Voronoi cells.
 */
const panelOf = (slug: string) => (AIRPORTS.find((airport) => airport.slug === slug)!.region === 'peninsular' ? 'peninsular' : 'borneo');
const others = AIRPORTS.filter((airport) => airport.classification !== 'international');
const apart = (a: readonly number[], b: readonly number[]) => a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1];
/** The band index of a panel drawn `px` wide (the lower edge at or under it). */
const bandAt = (px: number) => BANDS.reduce((found, band, index) => (px >= band ? index : found), 0);
/** Codes drawn at a band. */
const shownAt = (panel: (typeof PANELS)[number], band: number) =>
  others.filter((airport) => panelOf(airport.slug) === panel.id && CODE_PLACEMENTS.get(airport.slug)!.bands.includes(BANDS.indexOf(band as (typeof BANDS)[number])));

describe('network map codes (polish 2, round 11)', () => {
  it('has a place for every domestic airport and STOLport', () => {
    for (const airport of others) expect(CODE_PLACEMENTS.get(airport.slug), airport.slug).toBeDefined();
  });

  for (const panel of PANELS) {
    for (const band of bandsOf(panel)) {
      it(`keeps every code drawn on the ${panel.id} panel at the ${band} px band inside it and clear of every marker, label and code`, () => {
        const width = (panel.east - panel.west) * 46;
        const height = (panel.north - panel.south) * 46;
        const boxes = shownAt(panel, band).map((airport) => ({ airport, box: codeBoxAt(airport, CODE_PLACEMENTS.get(airport.slug)!, band) }));
        const labels = AIRPORTS.filter((airport) => airport.classification === 'international' && panelOf(airport.slug) === panel.id).map((airport) => ({
          airport,
          box: textBox(labelPlacement(airport).origin, airport.code, labelSizeAt(panel, band)),
        }));
        for (const { airport, box } of boxes) {
          expect(box[0], airport.slug).toBeGreaterThanOrEqual(0);
          expect(box[1], airport.slug).toBeGreaterThanOrEqual(0);
          expect(box[2], airport.slug).toBeLessThanOrEqual(width);
          expect(box[3], airport.slug).toBeLessThanOrEqual(height);
          expect(clearOfMarkers(box, panel, band), `${airport.code} clear of the markers`).toBe(true);
          for (const other of [...boxes, ...labels]) {
            if (other.airport.slug === airport.slug) continue;
            expect(apart(box, other.box), `${airport.code} and ${other.airport.code}`).toBe(true);
          }
        }
      });
    }
  }

  // The widths each panel is drawn at (round 11): the directory, the network pages and the home
  // from 1280 px (peninsula 362 to 367, Borneo 678 to 690), 1024 px (291 to 297 and 547 to 558), and
  // phones (390: Borneo 310 to 318 and the peninsula 155 to 159; 360: 280 to 288 and 140 to 144).
  it('shows every domestic code and most STOLport codes on a desktop, as the directory did', () => {
    const shown = [...shownAt(PANELS[0], BANDS[bandAt(366)]), ...shownAt(PANELS[1], BANDS[bandAt(690)])];
    for (const airport of others.filter((entry) => entry.classification === 'domestic')) expect(shown, airport.slug).toContain(airport);
    expect(shown.length).toBeGreaterThanOrEqual(28);
    const at1024 = [...shownAt(PANELS[0], BANDS[bandAt(296)]), ...shownAt(PANELS[1], BANDS[bandAt(558)])];
    expect(at1024.length).toBeGreaterThanOrEqual(24);
  });

  it('shows domestic codes on a phone, and STOLport codes where they have room', () => {
    for (const [peninsula, borneo] of [
      [155, 310],
      [159, 318],
      [140, 280],
      [144, 288],
    ]) {
      const domestic = [...shownAt(PANELS[0], BANDS[bandAt(peninsula)]), ...shownAt(PANELS[1], BANDS[bandAt(borneo)])].filter((airport) => airport.classification === 'domestic');
      expect(domestic.length, `${peninsula} and ${borneo} px`).toBeGreaterThanOrEqual(12);
    }
    const stolports = [...shownAt(PANELS[0], BANDS[bandAt(155)]), ...shownAt(PANELS[1], BANDS[bandAt(310)])].filter((airport) => airport.classification === 'stolport');
    expect(stolports.length).toBeGreaterThanOrEqual(4);
  });

  it('keeps every gateway label inside its panel and off every other marker at every band', () => {
    for (const airport of AIRPORTS.filter((entry) => entry.classification === 'international')) {
      const panel = PANELS.find((entry) => entry.id === panelOf(airport.slug))!;
      for (const band of bandsOf(panel)) {
        const box = textBox(labelPlacement(airport).origin, airport.code, labelSizeAt(panel, band));
        expect(box[0], `${airport.code} at ${band}`).toBeGreaterThanOrEqual(0);
        expect(box[1], `${airport.code} at ${band}`).toBeGreaterThanOrEqual(0);
        expect(box[2], `${airport.code} at ${band}`).toBeLessThanOrEqual((panel.east - panel.west) * 46);
        expect(box[3], `${airport.code} at ${band}`).toBeLessThanOrEqual((panel.north - panel.south) * 46);
        for (const other of AIRPORTS.filter((entry) => entry.slug !== airport.slug && panelOf(entry.slug) === panel.id)) {
          const marker = markerCircle(other);
          const nx = Math.min(Math.max(marker.x, box[0]), box[2]);
          const ny = Math.min(Math.max(marker.y, box[1]), box[3]);
          expect(Math.hypot(marker.x - nx, marker.y - ny), `${airport.code} and ${other.code} at ${band}`).toBeGreaterThan(marker.r * growAt(other, band));
        }
      }
    }
  });

  it('grows the small markers on a phone and never on a desktop', () => {
    const kud = AIRPORTS.find((airport) => airport.slug === 'kud')!;
    const kul = AIRPORTS.find((airport) => airport.slug === 'kul')!;
    expect(growAt(kud, BANDS[bandAt(690)])).toBe(1);
    expect(growAt(kud, BANDS[bandAt(558)])).toBe(1);
    // A 310 px Borneo panel: a STOLport's diamond is 5.9 drawing units, about 6 px on screen.
    expect(growAt(kud, BANDS[bandAt(310)])).toBeGreaterThan(1.5);
    expect(growAt(kul, BANDS[bandAt(155)])).toBe(1);
  });
});

describe('pointer targets (polish 2, round 11)', () => {
  it('gives each marker a title disc no wider than the space to its nearest neighbour', () => {
    for (const airport of AIRPORTS) {
      const own = markerCircle(airport);
      for (const other of AIRPORTS.filter((entry) => entry.slug !== airport.slug && panelOf(entry.slug) === panelOf(airport.slug))) {
        const circle = markerCircle(other);
        expect(targetRadius(airport) + targetRadius(other), `${airport.code} and ${other.code}`).toBeLessThanOrEqual(Math.hypot(circle.x - own.x, circle.y - own.y) + 1e-9);
      }
    }
  });

  // The directory's pointer links (round 11): the Kelabit highlands put five pairs of 12 px links
  // over each other at 390 px. Each link is now its marker's Voronoi cell: every point of it is at
  // least as near its own marker as any other, so two cells share at most an edge.
  it('clips each pointer link to the cell of points nearer its marker than any other', () => {
    for (const airport of AIRPORTS) {
      const own = markerCircle(airport);
      const cell = targetCell(airport);
      expect(cell.length, airport.slug).toBeGreaterThanOrEqual(3);
      const centre = cell.reduce((sum, point) => [sum[0] + point[0] / cell.length, sum[1] + point[1] / cell.length], [0, 0]);
      for (const point of [...cell, centre]) {
        for (const other of AIRPORTS.filter((entry) => entry.slug !== airport.slug && panelOf(entry.slug) === panelOf(airport.slug))) {
          const far = markerCircle(other);
          expect(Math.hypot(point[0] - own.x, point[1] - own.y), `${airport.code} cell and ${other.code}`).toBeLessThanOrEqual(Math.hypot(point[0] - far.x, point[1] - far.y) + 1e-6);
        }
      }
      // Its own marker is inside its cell.
      let inside = false;
      for (let i = 0, j = cell.length - 1; i < cell.length; j = i++) {
        const [a, b] = [cell[i], cell[j]];
        if (a[1] > own.y !== b[1] > own.y && own.x < ((b[0] - a[0]) * (own.y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
      }
      expect(inside, airport.slug).toBe(true);
    }
  });
});

describe('hub lines (polish 3)', () => {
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
