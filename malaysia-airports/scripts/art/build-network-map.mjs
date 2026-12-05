#!/usr/bin/env node
/**
 * Builds the coastlines of the network map on /[lang]/airports (round 10, client request 1).
 *
 * Source data, both public domain (https://www.naturalearthdata.com/about/terms-of-use/):
 * - Natural Earth 1:10m Admin 0 countries, via the `world-atlas` package (countries-10m.json);
 * - Natural Earth 1:10m minor islands (Pangkor, Redang, Perhentian and other islands that the
 *   countries layer leaves out), from the natural-earth-vector repository at tag v5.1.2. It is
 *   downloaded once into node_modules/.cache/network-map/.
 *
 * It projects the land into each panel's drawing units (plate carrée at SCALE units per degree,
 * the same as the markers in network-map.tsx), simplifies it (Visvalingam on the shared topology,
 * so land borders stay seamless), clips it to the panel with a margin and writes the SVG paths to
 * src/components/airport/network-map-coast.svg, a static file the map's `<use>` elements point at.
 * The page ships no map library and no coastline in its HTML: the browser fetches the file once
 * (hashed and cached, like any other static asset) and the page's own colours style it.
 *
 *   node scripts/art/build-network-map.mjs
 *
 * Dev dependencies: world-atlas, topojson-client, topojson-simplify, d3-geo.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoArea, geoContains, geoEquirectangular, geoPath } from 'd3-geo';
import { feature, merge } from 'topojson-client';
import { presimplify, simplify } from 'topojson-simplify';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = join(root, 'src/components/airport/network-map-coast.svg');
const CACHE = join(root, 'node_modules/.cache/network-map');
const MINOR_ISLANDS_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_minor_islands.geojson';

/** Keep in step with PANELS in network-map.tsx (network-map.test.ts checks it). */
const SCALE = 46;
const PANELS = {
  peninsular: { west: 99.2, east: 104.8, south: 0.6, north: 7.5 },
  borneo: { west: 109.2, east: 119.7, south: 0.6, north: 7.5 },
};
/** Land is clipped this far outside the panel, so no clipped edge or its stroke shows inside it. */
const MARGIN = 6;
/** Visvalingam threshold: triangles under this area (drawing units squared) are removed. */
const MIN_AREA = 0.3;
/** How much coarser the neighbours' own coasts are than Malaysia's (a multiple of MIN_AREA). */
const NEIGHBOUR_FACTOR = 15;
/** Islands smaller than this (units squared) are dropped, unless an airport stands on them. */
const MIN_ISLAND = { malaysia: 0.35, neighbours: 10 };
const NEIGHBOURS = new Set(['Thailand', 'Singapore', 'Indonesia', 'Brunei', 'Philippines']);

const topology = JSON.parse(readFileSync(join(root, 'node_modules/world-atlas/countries-10m.json'), 'utf8'));
const minorIslands = await loadMinorIslands();
const airports = readAirports();

// Simplify the whole topology once: shared arcs (the land borders) are simplified once for both
// sides, so they stay seamless. Arcs that only the neighbours use count NEIGHBOUR_FACTOR times
// less, so the faint context land is coarser (and smaller) than Malaysia's own coast.
const degreesPerUnit = 1 / SCALE;
const presimplified = presimplify(topology);
const malaysiaArcs = new Set();
const collect = (arcs) => (typeof arcs[0] === 'number' ? arcs.forEach((arc) => malaysiaArcs.add(arc < 0 ? ~arc : arc)) : arcs.forEach(collect));
collect(presimplified.objects.countries.geometries.find((geometry) => geometry.properties.name === 'Malaysia').arcs);
presimplified.arcs.forEach((arc, index) => {
  if (!malaysiaArcs.has(index)) for (const point of arc) point[2] /= NEIGHBOUR_FACTOR;
});
const simplified = simplify(presimplified, MIN_AREA * degreesPerUnit * degreesPerUnit);
const countries = feature(simplified, simplified.objects.countries).features;
const malaysia = countries.find((country) => country.properties.name === 'Malaysia');
const neighbours = countries.filter((country) => NEIGHBOURS.has(country.properties.name));
if (!malaysia || neighbours.length !== NEIGHBOURS.size) throw new Error('Natural Earth countries missing');
// One outline for the neighbours, so their shared borders do not draw as coast.
const neighbourGeometries = simplified.objects.countries.geometries.filter((geometry) => NEIGHBOURS.has(geometry.properties.name));
const neighbourLand = { type: 'Feature', properties: {}, geometry: merge(simplified, neighbourGeometries) };

// Each minor island goes with the country of the nearest land (by its first vertex).
const islandsMalaysia = [];
const islandsNeighbours = [];
for (const island of minorIslands) {
  const owner = nearestCountry(island, [malaysia, ...neighbours]);
  (owner === malaysia ? islandsMalaysia : islandsNeighbours).push(island);
}

const out = {};
for (const [id, panel] of Object.entries(PANELS)) {
  const width = round((panel.east - panel.west) * SCALE);
  const height = round((panel.north - panel.south) * SCALE);
  const projection = geoEquirectangular()
    .scale((SCALE * 180) / Math.PI)
    .translate([-panel.west * SCALE, panel.north * SCALE])
    .precision(0)
    .clipExtent([
      [-MARGIN, -MARGIN],
      [width + MARGIN, height + MARGIN],
    ]);
  const keepIsland = (polygon) => airports.some((airport) => geoContains(polygon, [airport.lon, airport.lat]));
  out[id] = {
    ...panel,
    width,
    height,
    malaysia: pathOf(projection, [malaysia, ...islandsMalaysia], MIN_ISLAND.malaysia, keepIsland),
    neighbours: pathOf(projection, [neighbourLand, ...islandsNeighbours], MIN_ISLAND.neighbours, () => false),
  };
}

// One file for both panels: a <g> per panel (its bounds in data attributes, for checks) holding
// Malaysia's land and the neighbouring land as two paths, drawn only where a <use> points at them.
const groups = Object.entries(out).map(
  ([id, g]) =>
    `<g id="${id}" data-west="${g.west}" data-east="${g.east}" data-south="${g.south}" data-north="${g.north}" data-width="${g.width}" data-height="${g.height}">` +
    `<path id="${id}-malaysia" vector-effect="non-scaling-stroke" d="${g.malaysia}"/>` +
    `<path id="${id}-neighbours" vector-effect="non-scaling-stroke" d="${g.neighbours}"/></g>`,
);
const body = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${out.borneo.width} ${out.peninsular.height}">
<!-- Coastlines of the network map on /[lang]/airports, in each panel's drawing units (plate carree,
${SCALE} units per degree, origin at the panel's north-west corner). GENERATED by
scripts/art/build-network-map.mjs from Natural Earth 1:10m (Admin 0 countries via world-atlas, and
minor islands), public domain. Do not edit by hand. -->
<defs>
${groups.join('\n')}
</defs>
</svg>
`;
writeFileSync(OUT, body);
for (const [id, panel] of Object.entries(out)) console.log(`${id}: malaysia ${panel.malaysia.length} B, neighbours ${panel.neighbours.length} B`);
console.log(`wrote ${OUT.replace(root + '/', '')} (${body.length} bytes)`);

/* ------------------------------------------------------------------------------------------ */

function round(value) {
  return Math.round(value * 10) / 10;
}

/** The clipped, projected rings of some features as one compact SVG path (relative, 0.1 units). */
function pathOf(projection, features, minIsland, keepSmall) {
  const rings = [];
  let ring = null;
  const context = {
    moveTo(x, y) {
      ring = [[x, y]];
    },
    lineTo(x, y) {
      ring.push([x, y]);
    },
    closePath() {
      if (ring) rings.push(ring);
      ring = null;
    },
    arc() {},
  };
  const path = geoPath(projection, context);
  for (const f of features) {
    const polygons = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
    for (const coordinates of polygons) {
      const polygon = { type: 'Polygon', coordinates };
      const before = rings.length;
      path(polygon);
      // Drop specks, but never an island with an airport on it.
      const added = rings.splice(before);
      const area = added.reduce((sum, r) => sum + Math.abs(signedArea(r)), 0);
      if (area >= minIsland || (area > 0 && keepSmall(polygon))) rings.push(...added);
    }
  }
  return rings.map(encodeRing).filter(Boolean).join('');
}

function signedArea(ring) {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) sum += (ring[j][0] - ring[i][0]) * (ring[j][1] + ring[i][1]);
  return sum / 2;
}

/** M x y then relative l steps at 0.1 units, dropping repeated points; Z closes. */
function encodeRing(ring) {
  const points = [];
  for (const [x, y] of ring) {
    const p = [Math.round(x * 10), Math.round(y * 10)];
    const last = points[points.length - 1];
    if (!last || last[0] !== p[0] || last[1] !== p[1]) points.push(p);
  }
  if (points.length < 3) return '';
  const num = (n) => {
    const s = (n / 10).toString();
    return s.startsWith('0.') ? s.slice(1) : s.startsWith('-0.') ? '-' + s.slice(2) : s;
  };
  const pair = (dx, dy) => {
    const a = num(dx);
    const b = num(dy);
    return a + (b.startsWith('-') ? '' : ' ') + b;
  };
  let d = `M${pair(points[0][0], points[0][1])}l`;
  let previous = points[0];
  let first = true;
  for (const p of points.slice(1)) {
    const step = pair(p[0] - previous[0], p[1] - previous[1]);
    d += (first || step.startsWith('-') ? '' : ' ') + step;
    first = false;
    previous = p;
  }
  return d + 'z';
}

/** The feature whose outline has the vertex nearest to the island's first vertex. */
function nearestCountry(island, candidates) {
  const [lon, lat] = firstVertex(island.geometry);
  let best = null;
  let bestDistance = Infinity;
  for (const country of candidates) {
    for (const [x, y] of vertices(country.geometry)) {
      const distance = (x - lon) ** 2 + (y - lat) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = country;
      }
    }
  }
  return best;
}

function firstVertex(geometry) {
  return geometry.type === 'Polygon' ? geometry.coordinates[0][0] : geometry.coordinates[0][0][0];
}

function* vertices(geometry) {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  for (const polygon of polygons) for (const ring of polygon) yield* ring;
}

/** Natural Earth minor islands inside the panels, wound the way d3 expects (clockwise outer rings). */
async function loadMinorIslands() {
  const file = join(CACHE, 'ne_10m_minor_islands.geojson');
  if (!existsSync(file)) {
    mkdirSync(CACHE, { recursive: true });
    const response = await fetch(MINOR_ISLANDS_URL);
    if (!response.ok) throw new Error(`Natural Earth minor islands: HTTP ${response.status}`);
    writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  }
  const all = JSON.parse(readFileSync(file, 'utf8')).features;
  const inside = (f) => {
    for (const [lon, lat] of vertices(f.geometry)) {
      for (const panel of Object.values(PANELS)) {
        if (lon > panel.west - 0.3 && lon < panel.east + 0.3 && lat > panel.south - 0.3 && lat < panel.north + 0.3) return true;
      }
    }
    return false;
  };
  return all.filter(inside).map((f) => {
    const polygons = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((polygon) => {
      // GeoJSON (RFC 7946) winds outer rings anticlockwise; d3 reads that as "the whole globe but the island".
      return geoArea({ type: 'Polygon', coordinates: polygon }) > 2 * Math.PI ? polygon.map((ring) => [...ring].reverse()) : polygon;
    });
    return { type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: polygons } };
  });
}

/** Airport positions from the registry rows in src/content/airports.ts (for "keep this island"). */
function readAirports() {
  const source = readFileSync(join(root, 'src/content/airports.ts'), 'utf8');
  const rows = [...source.matchAll(/code: '([A-Z]{3})'[^\n]*?lat: (-?[\d.]+), lon: (-?[\d.]+)/g)];
  if (rows.length !== 39) throw new Error(`expected 39 airports in airports.ts, found ${rows.length}`);
  return rows.map(([, code, lat, lon]) => ({ code, lat: Number(lat), lon: Number(lon) }));
}

