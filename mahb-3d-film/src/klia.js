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
