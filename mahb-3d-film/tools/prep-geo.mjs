// Pre-computes geographic data used by the film:
//  assets/globe_dots.json  - [lat, lon] dot grid of land for the 3D globe
//  assets/malaysia.json    - Malaysia outline rings [[lon,lat],...] for the extruded map
import fs from 'node:fs';
import { feature } from 'topojson-client';
import { geoArea } from 'd3-geo';

const land50 = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json'));
const landGeo = feature(land50, land50.objects.land);

// Planar point-in-polygon with per-polygon bounding boxes (data is already cut at the antimeridian)
const polysL = landGeo.features.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates);
const boxed = polysL.map(rings => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of rings[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { rings, x0, y0, x1, y1 };
});
function inRing(ring, x, y) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function isLand(x, y) {
  for (const b of boxed) {
    if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) continue;
    if (inRing(b.rings[0], x, y) && !b.rings.slice(1).some(h => inRing(h, x, y))) return true;
  }
  return false;
}
const dots = [];
const step = 1.0; // degrees of latitude between rows
for (let lat = -56; lat <= 78; lat += step) {
  const circ = Math.cos((lat * Math.PI) / 180);
  const n = Math.max(8, Math.round((360 / step) * circ));
  for (let i = 0; i < n; i++) {
    const lon = -180 + (i + 0.5) * (360 / n);
    if (isLand(lon, lat)) dots.push([+lat.toFixed(2), +lon.toFixed(2)]);
  }
}
fs.writeFileSync('assets/globe_dots.json', JSON.stringify(dots));
console.log('globe dots', dots.length);

const c10 = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json'));
const countries = feature(c10, c10.objects.countries);
const my = countries.features.find(f => f.id === '458' || f.properties.name === 'Malaysia');
const polys = my.geometry.type === 'Polygon' ? [my.geometry.coordinates] : my.geometry.coordinates;
const rings = [];
for (const poly of polys) {
  const area = geoArea({ type: 'Polygon', coordinates: poly });
  if (area < 2e-6) continue; // skip tiny islets
  // simplify: keep points at least 0.02 deg apart
  const outer = poly[0];
  const out = [];
  for (const p of outer) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.025) out.push([+p[0].toFixed(3), +p[1].toFixed(3)]);
  }
  if (out.length > 4) rings.push(out);
}
fs.writeFileSync('assets/malaysia.json', JSON.stringify(rings));
console.log('malaysia rings', rings.length, rings.map(r => r.length).join(','));
