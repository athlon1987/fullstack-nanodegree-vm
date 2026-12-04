// Reusable props: digital ad screens, palms, street lamps, mirrored studio floor.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { canvasTexture, glowSprite, rng, W, H } from './lib.js';
import { makeAd, screenMaterial } from './ads.js';

// A framed digital screen playing an animated ad. Returns a group with .update(t) and .setOn(v).
export function adScreen(w, h, adId, { px = 1024, bezel = 0.08, depth = 0.18, frame = '#1a2233', intensity = 1.7, glow = true, back = true } = {}) {
  const g = new THREE.Group();
  const aspect = w / h;
  const cw = aspect >= 1 ? px : Math.round(px * aspect), ch = aspect >= 1 ? Math.round(px / aspect) : px;
  const ad = makeAd(adId, cw, ch);
  const mat = screenMaterial(ad.tex, intensity);
  const box = new THREE.Mesh(new RoundedBoxGeometry(w + bezel * 2, h + bezel * 2, depth, 2, Math.min(0.06, bezel)), new THREE.MeshStandardMaterial({ color: frame, metalness: 0.85, roughness: 0.28 }));
  box.position.z = -depth / 2;
  g.add(box);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  scr.position.z = 0.002;
  g.add(scr);
  if (back) { const s2 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); s2.rotation.y = Math.PI; s2.position.z = -depth - 0.002; g.add(s2); }
  let halo = null;
  if (glow) { halo = glowSprite('#9fc8ff', Math.max(w, h) * 1.9, 0.12); halo.position.z = -0.3; g.add(halo); }
  g.userData = { ad, mat, halo };
  g.update = t => { ad.update(t); mat.uniforms.uTime.value = t; };
  g.setOn = v => { mat.uniforms.uOn.value = v; if (halo) halo.material.opacity = 0.12 * v; };
  return g;
}

let _leaf;
function leafTexture() {
  if (_leaf) return _leaf;
  _leaf = canvasTexture(128, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round';
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
    ctx.lineWidth = 5;
    for (let y = 10; y < h - 10; y += 14) {
      const L = (w / 2 - 4) * Math.sin(Math.PI * (y / h) * 0.95 + 0.1);
      ctx.beginPath(); ctx.moveTo(w / 2, y); ctx.lineTo(w / 2 - L, y + 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w / 2, y); ctx.lineTo(w / 2 + L, y + 26); ctx.stroke();
    }
  }).tex;
  return _leaf;
}

// Stylised palm tree (tropical silhouette)
export function palm(seed = 1, height = 9, color = '#123022') {
  const r = rng(seed);
  const g = new THREE.Group();
  const pts = [];
  const lean = (r() - 0.5) * 1.4;
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector3(lean * t * t, t * height, lean * 0.3 * t)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.22, 7), new THREE.MeshStandardMaterial({ color: '#2b2219', roughness: 0.9 }));
  g.add(trunk);
  const top = curve.getPoint(1);
  const lm = new THREE.MeshStandardMaterial({ color, alphaMap: leafTexture(), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8 });
  const n = 11;
  for (let i = 0; i < n; i++) {
    const geo = new THREE.PlaneGeometry(1.4, 4.6, 1, 10);
    geo.translate(0, 2.3, 0);
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setZ(k, -Math.pow(y / 4.6, 2) * 2.4); }
    geo.computeVertexNormals();
    const leaf = new THREE.Mesh(geo, lm);
    leaf.position.copy(top);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = (i / n) * Math.PI * 2 + r() * 0.3;
    leaf.rotation.x = -0.5 - r() * 0.5;
    g.add(leaf);
  }
  return g;
}

export function streetLamp(h = 9, side = 1) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: '#3a4458', metalness: 0.7, roughness: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, h, 8), m); pole.position.y = h / 2; g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.12), m); arm.position.set(-side * 1.0, h, 0); g.add(arm);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.35), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd9a0').multiplyScalar(4) })); head.position.set(-side * 1.9, h - 0.08, 0); g.add(head);
  const s = glowSprite('#ffc27a', 3.2, 0.55); s.position.copy(head.position); g.add(s);
  return g;
}

// Studio floor: real mirror reflection under a darkening gradient
export function mirrorFloor(y = 0, size = 120, tint = '#8a93a6', darkness = 0.78) {
  const g = new THREE.Group();
  const mirror = new Reflector(new THREE.PlaneGeometry(size, size), { textureWidth: W / 2, textureHeight: H / 2, color: tint });
  mirror.rotation.x = -Math.PI / 2; mirror.position.y = y; g.add(mirror);
  const dim = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uD: { value: darkness } },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uD; varying vec3 vP; void main(){ float d = length(vP.xy*vec2(0.07,0.12)); gl_FragColor = vec4(0.005,0.014,0.036, clamp(uD + d*0.25, 0., 1.)); }`,
  }));
  dim.rotation.x = -Math.PI / 2; dim.position.y = y + 0.01; g.add(dim);
  return g;
}
