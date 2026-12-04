// Procedural KLIA-inspired architecture: the signature canopy of roof "umbrellas" on conical columns,
// plus a control-tower silhouette. Shared by several scenes.
import * as THREE from 'three';
import { canvasTexture, glowSprite } from './lib.js';

let _slats;
function slatTexture() {
  if (_slats) return _slats;
  _slats = canvasTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#9c7350'); g.addColorStop(0.5, '#c79a6c'); g.addColorStop(1, '#9c7350');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { ctx.fillStyle = 'rgba(40,20,5,0.35)'; ctx.fillRect(0, y, w, 2); ctx.fillStyle = 'rgba(255,230,190,0.12)'; ctx.fillRect(0, y + 3, w, 1); }
  }).tex;
  _slats.wrapS = _slats.wrapT = THREE.RepeatWrapping;
  _slats.repeat.set(1, 6);
  return _slats;
}

export function roofGeometry(S = 12, H0 = 9, A = 4.2, seg = 36) {
  const g = new THREE.PlaneGeometry(S, S, seg, seg);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / (S / 2), v = p.getZ(i) / (S / 2);
    const m = Math.pow(Math.pow(Math.abs(u), 4) + Math.pow(Math.abs(v), 4), 0.25); // rounded square distance
    const r = Math.sqrt(u * u + v * v) / Math.SQRT2;
    const rc = Math.sqrt(u * u + v * v);
    const blend = Math.min(1, Math.max(0, (rc - 0.45) / 0.45));
    const me = rc * (1 - blend) + m * blend; // circular near the column funnel, square at the ridges
    const y = H0 + A * Math.pow(Math.min(me, 1), 1.6);
    p.setY(i, y);
    // radial slat direction: uv = (angle, radius)
    uv.setXY(i, (Math.atan2(v, u) / Math.PI + 1) * 4, r * 1.2);
  }
  g.computeVertexNormals();
  return g;
}

export function columnGeometry(H0 = 9) {
  const pts = [
    [0.0, 0], [0.5, 0], [0.5, 0.25], [0.42, 0.4], [0.38, H0 - 3.4], [0.55, H0 - 2.3], [1.2, H0 - 1.0], [2.2, H0 + 0.55], [2.95, H0 + 1.35], [0.0, H0 + 1.35],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 40);
  g.computeVertexNormals();
  return g;
}

export function buildCanopy({ nx = 5, nz = 9, S = 12, H0 = 9, A = 4.2, x0 = 0, z0 = 0, skylight = 3.2, lights = true } = {}) {
  const grp = new THREE.Group();
  const roofG = roofGeometry(S, H0, A);
  const roofMat = new THREE.MeshStandardMaterial({ color: '#c99d74', map: slatTexture(), roughness: 0.75, metalness: 0.05, side: THREE.DoubleSide, envMapIntensity: 0.35 });
  const colMat = new THREE.MeshStandardMaterial({ color: '#7d8492', roughness: 0.5, metalness: 0.25, envMapIntensity: 0.45 });
  const n = nx * nz;
  const roofs = new THREE.InstancedMesh(roofG, roofMat, n);
  const cols = new THREE.InstancedMesh(columnGeometry(H0), colMat, n);
  const o = new THREE.Object3D();
  let k = 0;
  const centres = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + (i - (nx - 1) / 2) * S, z = z0 - j * S;
    o.position.set(x, 0, z); o.updateMatrix();
    roofs.setMatrixAt(k, o.matrix); cols.setMatrixAt(k, o.matrix); k++;
    centres.push(new THREE.Vector3(x, 0, z));
  }
  grp.add(roofs, cols);

  // skylight ridges along module edges (bright strips with steel trusses)
  const yR = H0 + A * 1.0 + 0.02;
  const skyMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#dff1ff').multiplyScalar(skylight), side: THREE.DoubleSide });
  const trussMat = new THREE.MeshStandardMaterial({ color: '#8d96a6', metalness: 0.7, roughness: 0.35 });
  const lenX = nx * S, lenZ = nz * S;
  const zc = z0 - (nz - 1) * S / 2;
  for (let i = 0; i <= nx; i++) {
    const x = x0 + (i - nx / 2) * S;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.7, lenZ), skyMat); s.rotation.x = Math.PI / 2; s.position.set(x, yR - 0.05, zc); grp.add(s);
    for (const d of [-0.45, 0.45]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, lenZ), trussMat); tr.position.set(x + d, yR - 0.2, zc); grp.add(tr); }
  }
  for (let j = 0; j <= nz; j++) {
    const z = z0 + S / 2 - j * S;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(lenX, 0.7), skyMat); s.rotation.x = Math.PI / 2; s.position.set(x0, yR - 0.05, z); grp.add(s);
    for (const d of [-0.45, 0.45]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(lenX, 0.35, 0.12), trussMat); tr.position.set(x0, yR - 0.2, z + d); grp.add(tr); }
  }
  // warm uplight halos at the column funnels
  if (lights) for (const c of centres) {
    const g = glowSprite('#ffb470', 7, 0.28); g.position.set(c.x, H0 - 0.2, c.z); grp.add(g);
  }
  grp.userData = { centres, H0, A, S, skyMat };
  return grp;
}

export function controlTower(h = 58) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#2a3550', roughness: 0.6, metalness: 0.2 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, h * 0.82, 24), mat); shaft.position.y = h * 0.41; g.add(shaft);
  const flare = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 1.6, h * 0.12, 32), mat); flare.position.y = h * 0.88; g.add(flare);
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, h * 0.07, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color('#8fd0ff').multiplyScalar(1.4) })); cab.position.y = h * 0.975; g.add(cab);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(4.8, h * 0.08, 32), mat); cap.position.y = h * 1.05; g.add(cap);
  const beacon = glowSprite('#ff3b3b', 6, 0.9); beacon.position.y = h * 1.12; g.add(beacon);
  g.userData.beacon = beacon;
  return g;
}

// stylised airliner tail fin silhouette
export function tailFin(color = '#e8eef8') {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(9, 0); s.lineTo(11.5, 11); s.lineTo(8.5, 11); s.lineTo(2.5, 2.4); s.lineTo(0, 2.2); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false });
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.2 }));
}

// Parked airliner (narrow-body proportions, metres; nose along +x, wheels on y = 0). Generic livery.
export function airliner({ tail = '#14306b', accent = '#ff7a2e', cabin = 1.0 } = {}) {
  const g = new THREE.Group();
  const L = 38, R = 2.0, CY = 3.7; // fuselage length, radius, centre height above ground
  // fuselage: lathe profile from tail cone (-y) to nose (+y), then laid along +x
  const prof = [[0.02, -19], [0.35, -18.6], [0.9, -17], [1.55, -14.5], [1.95, -11.5], [2.0, -9], [2.0, 13], [1.94, 15], [1.72, 16.6], [1.35, 17.8], [0.85, 18.6], [0.3, 19.05], [0.02, 19.15]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const fg = new THREE.LatheGeometry(prof, 48);
  fg.rotateZ(-Math.PI / 2);
  // tail cone sweeps up like a real airliner
  const pos = fg.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); if (x < -10) pos.setY(i, pos.getY(i) + Math.pow((-10 - x) / 9, 1.6) * 1.1); }
  // paint: grey belly, navy cheatline, white crown
  const cols = new Float32Array(pos.count * 3), cW = new THREE.Color('#f4f6fa'), cB = new THREE.Color('#b9c0cc'), cN = new THREE.Color(tail), cA = new THREE.Color(accent), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i) - (x < -10 ? Math.pow((-10 - x) / 9, 1.6) * 1.1 : 0);
    const v = y / R;
    if (v < -0.5) c.copy(cB); else if (v < -0.28 && v > -0.42 && x > -14 && x < 17) c.copy(cN); else if (v < -0.2 && v >= -0.28 && x > -14 && x < 14) c.copy(cA); else c.copy(cW);
    c.toArray(cols, i * 3);
  }
  fg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  fg.computeVertexNormals();
  { const nn = fg.attributes.normal; for (let i = 0; i < nn.count; i++) if (!Number.isFinite(nn.getX(i) + nn.getY(i) + nn.getZ(i)) || nn.getX(i) ** 2 + nn.getY(i) ** 2 + nn.getZ(i) ** 2 < 0.5) nn.setXYZ(i, Math.sign(pos.getX(i)) || 1, 0, 0); }
  const skin = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.9 });
  const fus = new THREE.Mesh(fg, skin); fus.position.y = CY; g.add(fus);

  // cabin windows (lit) and doors, both sides
  const winMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd9a6').multiplyScalar(1.15 * cabin) });
  const wins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.34, 0.06), winMat, 2 * 30);
  const o = new THREE.Object3D(); let n = 0;
  for (const s of [-1, 1]) for (let i = 0; i < 30; i++) {
    const x = 12.2 - i * 0.82; if (x > -11.5) { o.position.set(x, CY + 0.45, s * Math.sqrt(R * R - 0.45 * 0.45) * 1.002); o.rotation.set(0, 0, 0); o.updateMatrix(); wins.setMatrixAt(n++, o.matrix); }
  }
  wins.count = n; g.add(wins);
  const doorMat = new THREE.MeshStandardMaterial({ color: '#dfe4ec', roughness: 0.5 });
  for (const s of [-1, 1]) for (const x of [14.2, -11.0]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.75, 0.04), doorMat); d.position.set(x, CY + 0.05, s * (R + 0.005)); g.add(d); const e = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.02), new THREE.MeshBasicMaterial({ color: '#5b6474' })); e.position.copy(d.position); e.position.z -= s * 0.015; g.add(e); }
  // cockpit glazing
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0b1220', roughness: 0.05, metalness: 0.4, clearcoat: 1, envMapIntensity: 1.6 });
  for (const s of [-1, 0, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, s === 0 ? 1.1 : 0.06), glass); w.position.set(s === 0 ? 17.95 : 17.55, CY + 0.78, s * 1.25); w.rotation.y = s * 0.45; w.rotation.z = s === 0 ? -0.75 : -0.35; g.add(w); }

  const planform = (pts, thick) => { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => sh.lineTo(p[0], p[1])); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.4, bevelSize: thick * 0.35, bevelSegments: 2 }); geo.rotateX(Math.PI / 2); return geo; };
  const wingMat = new THREE.MeshPhysicalMaterial({ color: '#cfd5df', roughness: 0.35, metalness: 0.35, clearcoat: 0.6, envMapIntensity: 0.9, side: THREE.DoubleSide });
  const wingGeo = planform([[3.2, 0], [-4.6, 0], [-10.6, 16.6], [-8.6, 16.6]], 0.22);
  const tailMat = new THREE.MeshPhysicalMaterial({ color: tail, roughness: 0.3, metalness: 0.2, clearcoat: 1, envMapIntensity: 0.8, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(wingGeo, wingMat); w.position.set(0, CY - 1.1, s * 1.4); w.scale.z = s; w.rotation.x = -s * 0.09; g.add(w);
    // winglet
    const wl = new THREE.Mesh(planform([[0, 0], [-1.6, 0], [-2.1, 2.2], [-1.4, 2.2]], 0.1), tailMat); wl.rotation.x = s * -Math.PI / 2; wl.position.set(-8.7, CY - 1.1 + 16.6 * 0.09 + 0.05, s * 17.9); g.add(wl);
    // engine nacelle + pylon
    const eng = new THREE.Group(); eng.position.set(1.0, CY - 2.15, s * 5.6); g.add(eng);
    const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.78, 4.0, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: '#e9edf3', roughness: 0.25, metalness: 0.3, clearcoat: 1, side: THREE.DoubleSide, envMapIntensity: 0.9 }));
    nac.rotation.z = Math.PI / 2; eng.add(nac);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.09, 12, 32), new THREE.MeshStandardMaterial({ color: '#c3cad6', metalness: 0.8, roughness: 0.25 })); lip.rotation.y = Math.PI / 2; lip.position.x = 2.0; eng.add(lip);
    const fan = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshStandardMaterial({ color: '#1a1d24', metalness: 0.7, roughness: 0.4 })); fan.rotation.y = Math.PI / 2; fan.position.x = 1.75; eng.add(fan);
    const spin = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 16), new THREE.MeshStandardMaterial({ color: '#9aa3b2', metalness: 0.8, roughness: 0.3 })); spin.rotation.z = -Math.PI / 2; spin.position.x = 1.95; eng.add(spin);
    const ex = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.0, 20), new THREE.MeshStandardMaterial({ color: '#6c7380', metalness: 0.8, roughness: 0.35 })); ex.rotation.z = Math.PI / 2; ex.position.x = -2.4; eng.add(ex);
    const py = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 0.22), wingMat); py.position.set(-0.2, 0.95, 0); eng.add(py);
    // tailplane
    const hs = new THREE.Mesh(planform([[-14.6, 0], [-18.2, 0], [-19.9, 6.1], [-18.6, 6.1]], 0.14), wingMat); hs.position.set(0, CY + 0.55, s * 0.4); hs.scale.z = s; hs.rotation.x = -s * 0.1; g.add(hs);
    // navigation lights: port red (-z), starboard green (+z), white strobes
    const nl = glowSpriteLocal(s < 0 ? '#ff3b30' : '#3bff7a', 1.6); nl.position.set(-9.0, CY - 1.1 + 16.6 * 0.09, s * 18.1); g.add(nl);
  }
  // fin with generic livery: navy with an accent swoosh
  const finSh = new THREE.Shape(); finSh.moveTo(-12.8, 0); finSh.lineTo(-18.6, 0); finSh.lineTo(-20.4, 7.6); finSh.lineTo(-18.1, 7.6); finSh.closePath();
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finSh, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 }), tailMat);
  fin.position.set(0, CY + 1.5, -0.15); g.add(fin);
  const sw = new THREE.Shape(); sw.moveTo(-15.6, 0.4); sw.quadraticCurveTo(-17.6, 3.2, -19.4, 6.6); sw.lineTo(-19.0, 6.6); sw.quadraticCurveTo(-17.0, 3.6, -14.6, 0.4); sw.closePath();
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(sw), new THREE.MeshBasicMaterial({ color: new THREE.Color(accent).multiplyScalar(1.1), side: THREE.DoubleSide })); m.position.set(0, CY + 1.5, s * 0.27 - (s < 0 ? 0.0 : -0.0)); g.add(m); }
  // landing gear
  const gearMat = new THREE.MeshStandardMaterial({ color: '#2a2e36', metalness: 0.6, roughness: 0.5 });
  for (const [x, z] of [[15.5, 0], [-1.6, -2.9], [-1.6, 2.9]]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, CY - 1.6, 8), gearMat); strut.position.set(x, (CY - 1.6) / 2 + 0.45, z); g.add(strut);
    for (const dz of [-0.32, 0.32]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.32, 20), new THREE.MeshStandardMaterial({ color: '#111317', roughness: 0.9 })); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.48, z + dz); g.add(wh); }
  }
  // anti-collision beacons (animated by the scene through userData.beacons)
  const b1 = glowSpriteLocal('#ff2a1a', 2.4); b1.position.set(-2, CY + R + 0.15, 0); g.add(b1);
  const b2 = glowSpriteLocal('#ff2a1a', 2.0); b2.position.set(2, CY - R - 0.15, 0); g.add(b2);
  g.userData.beacons = [b1, b2];
  return g;
}

let _gt;
function glowSpriteLocal(color, size) {
  if (!_gt) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); _gt = new THREE.CanvasTexture(c);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: _gt, color: new THREE.Color(color).multiplyScalar(2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size); return s;
}
