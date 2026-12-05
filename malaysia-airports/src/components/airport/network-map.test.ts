import { describe, expect, it } from 'vitest';
import { AIRPORTS } from '@/content/airports';
import { labelPlacement, labelWidth, markerCircle } from './network-map';

describe('network map labels (round 5)', () => {
  const labels = AIRPORTS.filter((airport) => airport.classification === 'international').map(labelPlacement);

  it('labels every international airport', () => {
    expect(labels.map((label) => label.text).sort()).toEqual(['BKI', 'KCH', 'KUL', 'LGK', 'PEN']);
  });

  it('keeps every label inside its panel, so none is clipped at any width or zoom (the drawing scales as a whole)', () => {
    for (const label of labels) {
      const width = labelWidth(label.text);
      const left = label.anchor === 'start' ? label.x : label.x - width;
      const right = label.anchor === 'start' ? label.x + width : label.x;
      expect(left, `${label.text} left edge`).toBeGreaterThanOrEqual(0);
      expect(right, `${label.text} right edge`).toBeLessThanOrEqual(label.panelWidth);
      expect(label.y - 11, `${label.text} top`).toBeGreaterThanOrEqual(0);
      expect(label.y + 3, `${label.text} bottom`).toBeLessThanOrEqual(label.panelHeight);
    }
  });

  it('keeps every label clear of the other markers in its panel', () => {
    for (const label of labels) {
      const width = labelWidth(label.text);
      const left = label.anchor === 'start' ? label.x : label.x - width;
      const right = left + width;
      // Capitals: from the baseline up to about 0.75 em.
      const top = label.y - 11 * 0.75;
      const own = AIRPORTS.find((airport) => airport.slug === label.slug)!;
      for (const airport of AIRPORTS.filter((other) => other.slug !== label.slug && (other.region === 'peninsular') === (own.region === 'peninsular'))) {
        const marker = markerCircle(airport);
        const nearestX = Math.min(Math.max(marker.x, left), right);
        const nearestY = Math.min(Math.max(marker.y, top), label.y);
        expect(Math.hypot(marker.x - nearestX, marker.y - nearestY), `${label.text} and ${airport.code}`).toBeGreaterThan(marker.r);
      }
    }
  });

  it('draws Langkawi to the right of its marker, away from the west edge', () => {
    const lgk = labels.find((label) => label.slug === 'lgk')!;
    expect(lgk.anchor).toBe('start');
  });
});

describe('network map coastlines (round 10)', async () => {
  const { readFileSync } = await import('node:fs');
  const { PANELS, SCALE, hubRoutes } = await import('./network-map');

  /** The generated coastline file the map's `<use>` elements point at: a `<g>` per panel with its bounds and two paths. */
  const coast = readFileSync(new URL('./network-map-coast.svg', import.meta.url), 'utf8');
  const NETWORK_MAP_GEOMETRY = Object.fromEntries(
    [...coast.matchAll(/<g id="(\w+)" ((?:data-\w+="[^"]+" ?)+)><path id="\1-malaysia"[^>]* d="([^"]+)"\/><path id="\1-neighbours"[^>]* d="([^"]+)"\/><\/g>/g)].map(
      ([, id, data, malaysia, neighbours]) => {
        const value = (name: string) => Number(new RegExp(`data-${name}="([^"]+)"`).exec(data)?.[1]);
        const bounds = { west: value('west'), east: value('east'), south: value('south'), north: value('north'), width: value('width'), height: value('height') };
        return [id, { ...bounds, malaysia, neighbours }];
      },
    ),
  ) as Record<'peninsular' | 'borneo', { west: number; east: number; south: number; north: number; width: number; height: number; malaysia: string; neighbours: string }>;

  /** Rings of a generated path (`M x y l dx dy ... z`), in absolute drawing units. */
  const rings = (d: string): [number, number][][] =>
    d
      .split('M')
      .filter(Boolean)
      .map((part) => {
        const [start, rest = ''] = part.replace(/z$/, '').split('l');
        const at = (text: string) => (text.match(/-?\d*\.?\d+/g) ?? []).map(Number);
        const [x0, y0] = at(start);
        const steps = at(rest);
        const ring: [number, number][] = [[x0, y0]];
        for (let i = 0; i < steps.length; i += 2) {
          const [px, py] = ring[ring.length - 1];
          ring.push([px + steps[i], py + steps[i + 1]]);
        }
        return ring;
      });
  /** Even-odd point in polygon, as the SVG fill draws it. */
  const onLand = (d: string, x: number, y: number) =>
    rings(d).reduce((inside, ring) => {
      let crossings = 0;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) crossings++;
      }
      return crossings % 2 === 1 ? !inside : inside;
    }, false);

  it('is generated for the same panels and scale the markers use', () => {
    for (const panel of PANELS) {
      const g = NETWORK_MAP_GEOMETRY[panel.id];
      expect([g.west, g.east, g.south, g.north]).toEqual([panel.west, panel.east, panel.south, panel.north]);
      expect(g.width).toBeCloseTo((panel.east - panel.west) * SCALE, 1);
      expect(g.height).toBeCloseTo((panel.north - panel.south) * SCALE, 1);
    }
  });

  /** Shortest distance from a point to the outline (any ring). */
  const toCoast = (d: string, x: number, y: number) =>
    Math.min(
      ...rings(d).flatMap((ring) =>
        ring.map(([ax, ay], i) => {
          const [bx, by] = ring[(i + 1) % ring.length];
          const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
          return Math.hypot(x - (ax + t * (bx - ax)), y - (ay + t * (by - ay)));
        }),
      ),
    );

  it('puts every island airport on its island (no more island discs)', () => {
    for (const code of ['LGK', 'PEN', 'PKG', 'RDN', 'TOD', 'LBU']) {
      const airport = AIRPORTS.find((candidate) => candidate.code === code)!;
      const { x, y } = markerCircle(airport);
      const panel = airport.region === 'peninsular' ? 'peninsular' : 'borneo';
      expect(onLand(NETWORK_MAP_GEOMETRY[panel].malaysia, x, y), `${code} at ${x}, ${y}`).toBe(true);
    }
  });

  it('draws every marker on or touching Malaysian land (registry positions are rounded: BKI is on the shore, BKM on the border)', () => {
    for (const airport of AIRPORTS) {
      const { x, y, r } = markerCircle(airport);
      const land = NETWORK_MAP_GEOMETRY[airport.region === 'peninsular' ? 'peninsular' : 'borneo'].malaysia;
      expect(onLand(land, x, y) || toCoast(land, x, y) <= r, `${airport.code} at ${x}, ${y}`).toBe(true);
    }
  });

  it('stays small enough to send in the page (no map library, compact paths)', () => {
    const bytes = Object.values(NETWORK_MAP_GEOMETRY).reduce((sum, g) => sum + g.malaysia.length + g.neighbours.length, 0);
    expect(bytes).toBeLessThan(20_000);
  });

  it('draws a line from KUL to each other international airport, cut at the panel edges for Borneo', () => {
    const legs = hubRoutes();
    expect([...new Set(legs.map((leg) => leg.route))].sort()).toEqual(['kul-bki', 'kul-kch', 'kul-lgk', 'kul-pen']);
    for (const route of ['kul-bki', 'kul-kch']) {
      expect(legs.filter((leg) => leg.route === route).map((leg) => `${leg.panel}:${leg.leg}`)).toEqual(['peninsular:out', 'borneo:in']);
    }
    for (const route of ['kul-pen', 'kul-lgk']) expect(legs.filter((leg) => leg.route === route).map((leg) => leg.leg)).toEqual(['whole']);
  });
});
