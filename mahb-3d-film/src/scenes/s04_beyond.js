// 0:21 – 0:30  Beyond KLIA: a flat dot-matrix map of Malaysia, 21 airports as glowing bubbles.
import * as THREE from 'three';
import { backdrop, glowSprite, rng, toScreen, ease, ep, range, sstep, lerp, clamp, loadJSON, dust } from '../lib.js';
import { layer, mk, setFade, revealWords, splitWords, place, footnote, callout } from '../ui.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';

export const AIRPORTS = [
  // name, lat, lon, pax (m), kind
  ['KLIA', 2.743, 101.698, 63.4, 'hub'],
  ['Penang', 5.297, 100.277, 8.3, 'gw'], ['Langkawi', 6.33, 99.729, 2.9, 'gw'], ['Kota Kinabalu', 5.937, 116.051, 8.9, 'gw'], ['Kuching', 1.485, 110.347, 5.8, 'gw'],
  ['Subang', 3.131, 101.549, 0, 'd'], ['Alor Setar', 6.19, 100.398, 0, 'd'], ['Ipoh', 4.568, 101.092, 0, 'd'], ['Kota Bharu', 6.167, 102.293, 0, 'd'],
  ['Kuala Terengganu', 5.383, 103.103, 0, 'd'], ['Kuantan', 3.775, 103.209, 0, 'd'], ['Melaka', 2.263, 102.252, 0, 'd'], ['Sibu', 2.262, 111.985, 0, 'd'],
  ['Bintulu', 3.124, 113.02, 0, 'd'], ['Miri', 4.322, 113.987, 0, 'd'], ['Mulu', 4.048, 114.805, 0, 'd'], ['Limbang', 4.808, 115.01, 0, 'd'],
  ['Labuan', 5.301, 115.25, 0, 'd'], ['Sandakan', 5.901, 118.059, 0, 'd'], ['Lahad Datu', 5.032, 118.324, 0, 'd'], ['Tawau', 4.32, 118.128, 0, 'd'],
];
export const LON0 = 109.2, LAT0 = 4.0, K = 1.0;
export const proj = (lat, lon, y = 0) => new THREE.Vector3((lon - LON0) * K, y, -(lat - LAT0) * K);

// Flat map: dot-matrix land with a luminous coastline (no extrusion)
export async function buildMap(opts = {}) {
  const rings = await loadJSON('assets/malaysia.json');
  const g = new THREE.Group();
  const y = 0.02;
  const shapes = rings.map(r => new THREE.Shape(r.map(([lo, la]) => new THREE.Vector2((lo - LON0) * K, (la - LAT0) * K))));
  const geo = new THREE.ShapeGeometry(shapes, 6);
  geo.rotateX(-Math.PI / 2); geo.translate(0, y, 0);
  const fill = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uA: { value: 1 }, cBase: { value: new THREE.Color(opts.base ?? '#0a2a66') }, cDot: { value: new THREE.Color(opts.dot ?? '#58b2ff') } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uA; uniform vec3 cBase, cDot; varying vec2 vP;
      void main(){ vec2 q = vP / 0.17; vec2 f = fract(q) - 0.5; float d = length(f);
        float w = fwidth(d) * 1.2; float dotm = 1. - smoothstep(0.2 - w, 0.2 + w, d);
        float shade = 0.75 + 0.25 * sin(vP.x * 0.35 + 1.3);
        vec3 c = cBase * 0.9 + cDot * dotm * 1.15 * shade;
        gl_FragColor = vec4(c, uA * (0.55 + 0.45 * dotm)); }`,
  });
  const land = new THREE.Mesh(geo, fill); land.renderOrder = 2; g.add(land);
  // coastline: a crisp line plus a wide soft glow
  const res = new THREE.Vector2(1920, 1080);
  const crisp = new LineMaterial({ color: new THREE.Color('#9fdcff').multiplyScalar(1.8), linewidth: 2.2, transparent: true, depthWrite: false, resolution: res });
  const soft = new LineMaterial({ color: new THREE.Color('#2f8bff').multiplyScalar(1.4), linewidth: 9, transparent: true, opacity: 0.35, depthWrite: false, resolution: res });
  for (const r of rings) {
    const pts = []; for (const [lo, la] of [...r, r[0]]) { const v = proj(la, lo, y + 0.01); pts.push(v.x, v.y, v.z); }
    for (const m of [soft, crisp]) { const lg = new LineGeometry(); lg.setPositions(pts); const l = new Line2(lg, m); l.renderOrder = 3; g.add(l); }
  }
  const setOpacity = a => { fill.uniforms.uA.value = a; crisp.opacity = a; soft.opacity = 0.35 * a; };
  g.userData = { depth: y, setOpacity };
  return g;
}

export function seaGrid(size = 120, color = '#2a6cff') {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { c: { value: new THREE.Color(color) }, uTime: { value: 0 }, uA: { value: 1 } },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 c; uniform float uTime, uA; varying vec3 vP;
      void main(){ vec2 p = vP.xy; vec2 g = abs(fract(p*1.0) - 0.5); float line = smoothstep(0.03, 0.0, min(g.x, g.y));
        vec2 d = abs(fract(p*0.2) - 0.5); float major = smoothstep(0.012, 0.0, min(d.x, d.y));
        float fade = smoothstep(45., 5., length(p));
        float a = (line*0.12 + major*0.3) * fade * uA;
        gl_FragColor = vec4(c*a*1.2, a); }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  m.rotation.x = -Math.PI / 2;
  return m;
}

export function bubbleMaterial(color, inner = '#ffffff') {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { c: { value: new THREE.Color(color) }, ci: { value: new THREE.Color(inner) }, uO: { value: 1 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c, ci; uniform float uO; varying vec3 vN; varying vec3 vV;
      void main(){ float f = 1. - max(dot(vN, vV), 0.); float core = pow(max(dot(vN, normalize(vec3(-0.4,0.5,1.))),0.), 6.);
        vec3 col = c*(0.45 + 1.4*pow(f,2.2)) + ci*core*0.9; gl_FragColor = vec4(col*1.1, uO*(0.82 + 0.18*f)); }`,
  });
}

export default async function beyond(ctx) {
  const start = 21.0, end = 29.8;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.add(backdrop('#071c44', '#01040b', '#1d5fd0', new THREE.Vector3(0, 0.5, -1), 0.5, 3));
  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 500);
  scene.add(new THREE.HemisphereLight('#8cbcff', '#020611', 0.7));
  const key = new THREE.DirectionalLight('#ffffff', 1.0); key.position.set(-8, 14, 10); scene.add(key);

  const map = await buildMap();
  scene.add(map);
  const sea = seaGrid(); sea.position.y = -0.02; scene.add(sea);
  const under = glowSprite('#1f6bff', 40, 0.35); under.position.set(0, -1.5, 0); scene.add(under);
  const motes = dust(600, [50, 10, 30], '#8fc3ff', 0.05, 41); motes.position.y = 4; scene.add(motes);

  // airports
  const kp = proj(AIRPORTS[0][1], AIRPORTS[0][2], map.userData.depth);
  const items = AIRPORTS.map(([name, la, lo, pax, kind], i) => {
    const base = proj(la, lo, map.userData.depth + 0.02);
    const r = kind === 'hub' ? 0.62 : kind === 'gw' ? 0.16 + Math.sqrt(pax) * 0.085 : 0.1;
    const col = kind === 'hub' ? '#ffb03a' : kind === 'gw' ? '#7fd0ff' : '#3a9bff';
    const grp = new THREE.Group(); grp.position.copy(base); scene.add(grp);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), bubbleMaterial(col, kind === 'hub' ? '#fff3c8' : '#ffffff'));
    const h = r + (kind === 'hub' ? 0.5 : 0.35);
    ball.position.y = h; grp.add(ball);
    const halo = glowSprite(col, r * 5, 0.5); halo.position.y = h; grp.add(halo);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, h, 6, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.position.y = h / 2; grp.add(beam);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2), transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; grp.add(ring);
    const t0 = kind === 'hub' ? 0.45 : kind === 'gw' ? 1.0 + ['Penang', 'Langkawi', 'Kota Kinabalu', 'Kuching'].indexOf(name) * 0.22 : 2.0 + (i - 5) * 0.06;
    // network arc from KLIA
    let arc = null;
    if (i > 0) {
      const a = kp.clone(); a.y += 0.05; const b = base.clone();
      const mid = a.clone().lerp(b, 0.5); mid.y += 0.6 + a.distanceTo(b) * 0.22;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uProg: { value: 0 }, uTime: { value: 0 }, uOff: { value: i * 0.17 }, c: { value: new THREE.Color(kind === 'gw' ? '#9fdcff' : '#3a8bff') } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `uniform float uProg, uTime, uOff; uniform vec3 c; varying vec2 vUv; void main(){ float x = vUv.x; if (x > uProg) discard;
          float pulse = smoothstep(0.08, 0., abs(x - fract(uTime*0.5 + uOff))); float a = 0.35 + pulse*1.2; gl_FragColor = vec4(c*a*1.5, a); }`,
      });
      arc = { mesh: new THREE.Mesh(new THREE.TubeGeometry(curve, 48, kind === 'gw' ? 0.018 : 0.01, 5, false), mat), mat };
      scene.add(arc.mesh);
    }
    return { name, pax, kind, grp, ball, halo, beam, ring, h, r, t0, arc, base };
  });

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(1,5,16,.85), rgba(1,5,16,0) 40%), linear-gradient(rgba(1,5,16,.5), rgba(1,5,16,0) 22%)' });
  const title = mk(L, 'title', 'Beyond KLIA'); splitWords(title);
  const labeled = items.filter(it => it.kind !== 'd');
  labeled.forEach(it => {
    it.lab = mk(L, 'label', `<b>${it.name}</b> <i>${it.pax.toFixed(1)}m</i>`, { font: it.kind === 'hub' ? '600 26px Inter' : '600 20px Inter' });
  });
  const co = callout(L, 'Four international gateways · Sixteen domestic airports', 'Twenty-one airports, every state', 'Penang, Kota Kinabalu, Kuching and Langkawi: gateways in their own right', { style: { bottom: '120px' } });
  const foot = footnote(L, 'Schematic map. Bubble size = passenger movements, 2025.');

  const look = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    const k = ease.inOutCubic(range(lt, 0, 3.6));
    const drift = range(lt, 3.6, 8.8);
    const ang = lerp(-0.55, 0.05, k) + drift * 0.12;
    const dist = lerp(10, 19.5, k) - drift * 0.8;
    const elev = lerp(1.25, 0.72, k);
    const cx = lerp(-6.5, 0.0, k), cz = lerp(1.0, 0.6, k);
    camera.position.set(cx + Math.sin(ang) * dist * Math.cos(elev), Math.sin(elev) * dist, cz + Math.cos(ang) * dist * Math.cos(elev));
    look.set(cx, 0, cz + lerp(0, 1.7, k));
    camera.lookAt(look);
    camera.updateMatrixWorld();
    const mapIn = ep(lt, 0, 1.0);
    map.userData.setOpacity(mapIn);
    sea.material.uniforms.uA.value = mapIn;

    items.forEach(it => {
      const a = ease.outBack(range(lt, it.t0, it.t0 + 0.55));
      const s = Math.max(0.0001, a);
      it.ball.scale.setScalar(s);
      it.ball.position.y = it.h + Math.sin(t * 1.6 + it.base.x) * 0.05;
      it.halo.position.y = it.ball.position.y;
      it.halo.material.opacity = 0.45 * clamp(a);
      it.beam.scale.y = Math.max(0.001, clamp(a)); it.beam.position.y = it.h * clamp(a) / 2;
      const rp = (lt - it.t0) * 0.6 % 1;
      it.ring.scale.setScalar(0.1 + rp * (it.kind === 'hub' ? 1.7 : 0.9));
      it.ring.material.opacity = lt > it.t0 ? (1 - rp) * 0.8 : 0;
      if (it.arc) { it.arc.mat.uniforms.uProg.value = ease.inOutCubic(range(lt, it.t0 - 0.1, it.t0 + 0.7)); it.arc.mat.uniforms.uTime.value = lt; }
      if (it.lab) {
        const sp = toScreen(it.grp.position.clone().add(new THREE.Vector3(0, it.ball.position.y, 0)), camera);
        const off = it.kind === 'hub' ? 70 : 28;
        if (it.name === 'Langkawi' || it.name === 'Penang') place(it.lab, sp.x - off * 0.6, sp.y - (it.name === 'Langkawi' ? 26 : -8), 'right');
        else place(it.lab, sp.x + off, sp.y, 'left');
        setFade(it.lab, lt, it.t0 + 0.3, 8.2, { dy: 8, blur: 4 });
      }
    });
    revealWords(title, lt, 0.3, 8.2);
    co.update(lt, 3.1, 8.2);
    foot.update(lt, 1.0, 8.2);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.65, 0.5, 0.86] };
}
