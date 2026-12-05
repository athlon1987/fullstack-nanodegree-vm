// SATELLITE BUILDING: the landmark. Around the rainforest atrium, an immersive LED halo hangs over the trees,
// a 3D display launches an aircraft out of its screen and an LED fascia ribbon wraps the mezzanine.
// A business traveller stops at the balustrade and the halo's content lands on his phone.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { backdrop, glowSprite, ease, range, sstep, lerp, clamp, canvasTexture, noiseTexture, dust, toScreen, W, H } from '../lib.js';
import { layer, mk, setFade, place, callout } from '../ui.js';
import { makeAd, screenMaterial } from '../ads.js';
import { anamorphicBox } from '../formats.js';
import { airliner } from '../klia.js';
import { palm } from '../props.js';
import { person, crowdMember } from '../people.js';

const R_GARDEN = 10, R_MEZZ = 13, R_OUT = 23, Y_MEZZ = 6, Y_ROOF = 17;

function tree(seed) {
  let r = seed * 7 + 3; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const g = new THREE.Group();
  const h = 7 + rnd() * 7;
  const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(new THREE.Vector3((rnd() - 0.5) * 0.8 * t, t * h, (rnd() - 0.5) * 0.8 * t)); }
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.22 + rnd() * 0.15, 7), new THREE.MeshStandardMaterial({ color: '#4a3a2c', roughness: 0.9 }));
  g.add(trunk);
  const top = pts[6];
  const greens = ['#1b4f28', '#245e2d', '#2f6c30', '#163f22', '#3a7232'];
  const n = 6 + Math.floor(rnd() * 5);
  for (let i = 0; i < n; i++) {
    const s = 1.4 + rnd() * 1.8;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), new THREE.MeshStandardMaterial({ color: greens[Math.floor(rnd() * greens.length)], roughness: 0.85, flatShading: true }));
    m.position.set(top.x + (rnd() - 0.5) * 3.6, top.y - rnd() * 2.2, top.z + (rnd() - 0.5) * 3.6); m.scale.y = 0.7; g.add(m);
  }
  return g;
}

// panorama for the LED halo: three creatives side by side, seamless around the ring
function haloArt() {
  const W0 = 4096, H0 = 512;
  return canvasTexture(W0, H0, (c, w, h) => {
    const ids = [0, 4, 3, 8];
    ids.forEach((id, i) => { const ad = makeAd(id, w / ids.length, h); ad.update(2.0 + i); c.drawImage(ad.canvas, i * w / ids.length, 0); });
    // soft seams
    for (let i = 0; i < ids.length; i++) { const x = i * w / ids.length; const g = c.createLinearGradient(x - 60, 0, x + 60, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 60, 0, 120, h); }
  }).tex;
}

export default async function satellite(ctx) {
  const start = 79.5, end = 87.0;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.add(backdrop('#3d74c9', '#f4b07a', '#ffe2b8', new THREE.Vector3(0.3, 0.6, -0.6), 0.9, 4));
  scene.fog = new THREE.Fog('#2a3248', 70, 220);
  const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.05, 600);
  scene.add(new THREE.HemisphereLight('#fff0dc', '#3a3026', 0.42));
  const sun = new THREE.DirectionalLight('#ffe0b8', 1.15); sun.position.set(-20, 40, 10); scene.add(sun);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const p = new THREE.PointLight('#ffc890', 8, 22, 2); p.position.set(Math.cos(a) * 18, 4.5, Math.sin(a) * 18); scene.add(p); }

  // ground floor: polished stone ring with reflections
  const mirror = new Reflector(new THREE.CircleGeometry(R_OUT + 4, 96), { textureWidth: W / 2, textureHeight: H / 2, color: '#6d727c' });
  mirror.rotation.x = -Math.PI / 2; scene.add(mirror);
  const ft = noiseTexture(512, [150, 146, 140], 14, 8); ft.repeat.set(18, 18);
  const floor = new THREE.Mesh(new THREE.RingGeometry(R_GARDEN, R_OUT + 4, 96), new THREE.MeshStandardMaterial({ color: '#ffffff', map: ft, roughness: 0.3, transparent: true, opacity: 0.75 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.01; scene.add(floor);

  // rainforest garden in a glass drum
  const soil = new THREE.Mesh(new THREE.CircleGeometry(R_GARDEN, 64), new THREE.MeshStandardMaterial({ color: '#2a3d22', roughness: 1 }));
  soil.rotation.x = -Math.PI / 2; soil.position.y = 0.02; scene.add(soil);
  for (let i = 0; i < 16; i++) { const a = i * 2.39, rr = 2 + (i * 0.37 % 1) * 6.5; const t = tree(i + 5); t.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); t.rotation.y = a; scene.add(t); }
  for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.2; const t = tree(60 + i); t.position.set(Math.cos(a) * 8.4, 0, Math.sin(a) * 8.4); t.scale.setScalar(0.8); scene.add(t); }
  const ferns = new THREE.InstancedMesh(new THREE.ConeGeometry(0.6, 1.2, 6), new THREE.MeshStandardMaterial({ color: '#2f6a32', roughness: 0.9, flatShading: true }), 120);
  { const o = new THREE.Object3D(); for (let i = 0; i < 120; i++) { const a = i * 2.1, rr = 1 + ((i * 0.618) % 1) * 8.6; o.position.set(Math.cos(a) * rr, 0.5, Math.sin(a) * rr); o.scale.setScalar(0.6 + (i % 5) * 0.2); o.rotation.set(0, i, 0); o.updateMatrix(); ferns.setMatrixAt(i, o.matrix); } }
  scene.add(ferns);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(R_GARDEN, R_GARDEN, Y_ROOF, 96, 1, true), new THREE.MeshPhysicalMaterial({ color: '#bfe0ff', transparent: true, opacity: 0.05, roughness: 0.05, envMapIntensity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  drum.position.y = Y_ROOF / 2; scene.add(drum);
  const mull = new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.7, roughness: 0.3 });
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, Y_ROOF, 0.08), mull); m.position.set(Math.cos(a) * R_GARDEN, Y_ROOF / 2, Math.sin(a) * R_GARDEN); scene.add(m); }

  // mezzanine ring: slab, glass balustrade, the LED fascia ribbon on its edge, columns, shopfronts
  const slabM = new THREE.MeshStandardMaterial({ color: '#d8d4cc', roughness: 0.5 });
  const top = new THREE.Mesh(new THREE.RingGeometry(R_MEZZ, R_OUT, 96), new THREE.MeshStandardMaterial({ color: '#ffffff', map: ft, roughness: 0.3 })); top.rotation.x = -Math.PI / 2; top.position.y = Y_MEZZ; scene.add(top);
  const under = new THREE.Mesh(new THREE.RingGeometry(R_MEZZ, R_OUT, 96), slabM); under.rotation.x = Math.PI / 2; under.position.y = Y_MEZZ - 1.2; scene.add(under);
  const ribbonAd = makeAd(1, 2048, 128);
  const ribbonTex = canvasTexture(4096, 160, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0); ['#ff6a1f', '#ff9a3c', '#ff6a1f', '#2a62d6', '#ff6a1f'].forEach((col, i) => g.addColorStop(i / 4, col)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.font = "800 92px 'Inter Display'"; c.textBaseline = 'middle';
    ['YOUR BRAND, WRAPPED AROUND THE ATRIUM', 'FREE ROAMING IN 63 DESTINATIONS', 'DUTY FREE · AIRSIDE · ALL DAY'].forEach((s, i) => c.fillText(s, 80 + i * w / 3, h / 2 + 4));
  }).tex;
  ribbonTex.wrapS = THREE.RepeatWrapping; ribbonTex.repeat.set(-2, 1);
  const ribbonMat = screenMaterial(ribbonTex, 1.35);
  ribbonMat.side = THREE.BackSide;
  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(R_MEZZ - 0.02, R_MEZZ - 0.02, 1.15, 160, 1, true), ribbonMat);
  ribbon.position.y = Y_MEZZ - 0.6; scene.add(ribbon);
  const glassB = new THREE.Mesh(new THREE.CylinderGeometry(R_MEZZ + 0.1, R_MEZZ + 0.1, 1.05, 160, 1, true), new THREE.MeshPhysicalMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.14, roughness: 0.05, envMapIntensity: 1.2, side: THREE.DoubleSide, depthWrite: false }));
  glassB.position.y = Y_MEZZ + 0.55; scene.add(glassB);
  const hr = new THREE.Mesh(new THREE.TorusGeometry(R_MEZZ + 0.1, 0.04, 8, 200), new THREE.MeshStandardMaterial({ color: '#d7dbe2', metalness: 0.95, roughness: 0.15 })); hr.rotation.x = Math.PI / 2; hr.position.y = Y_MEZZ + 1.08; scene.add(hr);
  const colM = new THREE.MeshStandardMaterial({ color: '#eef0f3', roughness: 0.4, metalness: 0.2 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.13; for (const rr of [R_MEZZ + 1.2, R_OUT - 0.5]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(rr < 20 ? 0.26 : 0.4, rr < 20 ? 0.3 : 0.45, Y_ROOF, 20), colM); c.position.set(Math.cos(a) * rr, Y_ROOF / 2, Math.sin(a) * rr); scene.add(c); } }
  const shop = (name, warm, sign) => new THREE.MeshBasicMaterial({ map: canvasTexture(512, 400, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, warm); g.addColorStop(1, '#2a2420'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = sign; c.fillRect(0, 0, w, 70); c.fillStyle = '#fff'; c.font = "700 44px 'Inter Display'"; c.textAlign = 'center'; c.fillText(name, w / 2, 50);
    c.fillStyle = 'rgba(255,240,220,.55)'; for (let i = 0; i < 4; i++) c.fillRect(30 + i * 120, 140, 90, 6); for (let i = 0; i < 4; i++) c.fillRect(30 + i * 120, 230, 90, 6);
    c.fillStyle = 'rgba(30,26,22,.9)'; for (let x = 0; x <= w; x += 128) c.fillRect(x - 3, 70, 6, h);
  }).tex });
  const shopM = [shop('DUTY FREE', '#f2c79a', '#1c2e5a'), shop('CAFÉ', '#e8b080', '#6b3a17'), shop('LUXURY', '#f0d8c0', '#111111'), shop('BOOKS & GIFTS', '#e6c8a0', '#8a1d2a')];
  for (const y of [0, Y_MEZZ]) for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.6), shopM[(i + (y ? 1 : 0)) % 4]);
    s.position.set(Math.cos(a) * (R_OUT - 0.2), y + 1.9, Math.sin(a) * (R_OUT - 0.2)); s.lookAt(0, y + 1.9, 0); scene.add(s);
  }
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R_OUT, R_OUT, Y_ROOF, 96, 1, true), new THREE.MeshStandardMaterial({ color: '#3a3630', roughness: 0.8, side: THREE.BackSide }));
  outer.position.y = Y_ROOF / 2; scene.add(outer);
  // roof: timber ring with an oculus over the garden
  const sl = canvasTexture(512, 64, (c, w, h) => { c.fillStyle = '#6a4428'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 12) { c.fillStyle = '#b07a4b'; c.fillRect(x, 0, 8, h); } }).tex;
  sl.wrapS = sl.wrapT = THREE.RepeatWrapping; sl.repeat.set(60, 1);
  const roof = new THREE.Mesh(new THREE.RingGeometry(R_GARDEN, R_OUT + 1, 128, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', map: sl, roughness: 0.7, side: THREE.DoubleSide }));
  roof.rotation.x = Math.PI / 2; roof.position.y = Y_ROOF; scene.add(roof);
  const dl = new THREE.InstancedMesh(new THREE.CircleGeometry(0.1, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2dc').multiplyScalar(3) }), 200);
  { const o = new THREE.Object3D(); for (let i = 0; i < 200; i++) { const a = i * 0.5, rr = R_GARDEN + 1.5 + (i % 5) * 2.4; o.position.set(Math.cos(a) * rr, Y_ROOF - 0.02, Math.sin(a) * rr); o.rotation.set(Math.PI / 2, 0, 0); o.updateMatrix(); dl.setMatrixAt(i, o.matrix); } }
  scene.add(dl);

  // LANDMARK: the immersive LED halo suspended over the rainforest
  const haloTex = haloArt(); haloTex.wrapS = THREE.RepeatWrapping;
  const haloMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: haloTex }, uT: { value: 0 }, uOn: { value: 0 } },
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float uT, uOn; varying vec2 vUv;
      void main(){ vec3 c = pow(texture2D(map, vec2(vUv.x*2. + uT*0.025, vUv.y)).rgb, vec3(2.2));
        float px = 0.86 + 0.14*step(0.2, fract(vUv.x*1400.))*step(0.2, fract(vUv.y*150.));
        float wave = smoothstep(0.0, 0.12, uOn*1.15 - abs(fract(vUv.x + 0.25) - 0.5)*2.);
        gl_FragColor = vec4(mix(vec3(0.004,0.006,0.012), c*1.3*px, wave), 1.); }`,
  });
  const halo = new THREE.Group(); halo.position.y = 12.2; scene.add(halo);
  halo.add(new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 3.6, 160, 1, true), haloMat));
  const rimM = new THREE.MeshStandardMaterial({ color: '#20242c', metalness: 0.7, roughness: 0.3 });
  for (const y of [-1.85, 1.85]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(7.5, 0.1, 8, 160), rimM); rim.rotation.x = Math.PI / 2; rim.position.y = y; halo.add(rim); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, Y_ROOF - 14, 4), mull); c.position.set(Math.cos(a) * 7.5, (Y_ROOF - 14) / 2 + 1.85, Math.sin(a) * 7.5); halo.add(c); }
  const haloGlow = glowSprite('#ffb070', 30, 0); haloGlow.position.y = 12.2; scene.add(haloGlow);

  // 3D DISPLAY on the mezzanine, launching an aircraft out of the screen
  const box = anamorphicBox({ w: 6.4, h: 3.8, d: 4.2, faces: ['front', 'left'], kind: 'sky', tint: '#7fc0ff' });
  box.position.set(-15.2, Y_MEZZ + 3.4, 7.6); box.rotation.y = 2.04; scene.add(box);
  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.5, 0.4), rimM); legs.position.set(-15.2, Y_MEZZ + 0.75, 7.6); scene.add(legs);
  const jet = airliner({ tail: '#14306b', accent: '#ff7a2e', cabin: 0.5 }); jet.scale.setScalar(0.11);
  jet.traverse(m => { if (m.isMesh && m.material && m.material.isMeshPhysicalMaterial) { m.material = m.material.clone(); m.material.clearcoat = 0.2; m.material.roughness = 0.45; } });
  scene.add(jet);
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#d8ecff').multiplyScalar(1.4), transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  scene.add(trail);

  // ---- people
  const hero = person({ bag: '#2b3038', suit: '#1b2436', tie: '#8a1f2f', phone: true });
  scene.add(hero);
  const crowd = [];
  const ringWalker = (seed, rr, a0, y, v) => { const p = crowdMember(seed); scene.add(p); crowd.push({ p, rr, a0, y, v, ph: seed }); };
  for (let i = 0; i < 9; i++) ringWalker(300 + i, 15 + (i % 3) * 2.2, i * 0.7 + 0.2, Y_MEZZ, (i % 2 ? 1 : -1) * (1.0 + (i % 3) * 0.15));
  for (let i = 0; i < 12; i++) ringWalker(320 + i, 12 + (i % 4) * 2.4, i * 0.53, 0, (i % 2 ? 1 : -1) * (1.05 + (i % 3) * 0.12));
  // engagement: a stream of light from the halo into the phone
  const NB = 70;
  const beamGeo = new THREE.BufferGeometry(); beamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NB * 3), 3));
  const beam = new THREE.Points(beamGeo, new THREE.PointsMaterial({ color: new THREE.Color('#ffb36b').multiplyScalar(2.2), size: 0.09, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  beam.frustumCulled = false; scene.add(beam);
  const motes = dust(500, [40, 16, 40], '#ffe0b8', 0.04, 81); motes.position.set(0, 8, 0); scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(2,6,18,.86) 0%, rgba(2,6,18,.5) 30%, rgba(2,6,18,0) 52%)' });
  const co = callout(L, 'Satellite Building', 'Landmark installations', 'Immersive LED, 3D digital displays and signature brand spaces');
  const dot = '<span style="display:inline-block;width:14px;height:14px;border-radius:7px;background:#ff7a2e;margin-right:12px;box-shadow:0 0 14px #ff7a2e"></span>';
  const pins = ['Immersive LED halo', '3D digital display', 'LED fascia ribbon'].map(s => mk(L, 'label', dot + s, { font: "700 30px 'Inter Display'", textShadow: '0 2px 12px rgba(0,0,0,.85)', whiteSpace: 'nowrap' }));

  const look = new THREE.Vector3(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3(), ph = new THREE.Vector3();
  const J0 = new THREE.Vector3(), J1 = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    ribbonMat.uniforms.uTime.value = t; ribbonTex.offset.x = -t * 0.02;
    haloMat.uniforms.uT.value = t; haloMat.uniforms.uOn.value = ease.inOutCubic(range(lt, 0.2, 1.6));
    halo.rotation.y = t * 0.03;
    haloGlow.material.opacity = 0.16 * haloMat.uniforms.uOn.value;

    // traveller walks to the balustrade (toward the centre along -z), stops and raises his phone
    const walk = clamp(range(lt, 0, 2.6));
    const hz = lerp(19.0, 14.1, ease.outCubic(walk));
    hero.position.set(1.2, Y_MEZZ, hz); hero.rotation.y = Math.PI;
    const phase = (19.0 - hz) / 1.5 * Math.PI * 2;
    const phone = sstep(2.5, 3.2, lt);
    hero.pose(phase, { amt: 1 - sstep(2.0, 2.7, lt), lookUp: 0.32 * (1 - phone) * sstep(0.6, 1.6, lt) + 0.08, phoneUp: phone, t: lt });
    const conn = sstep(3.2, 4.4, lt);
    const pg = hero.userData.phone && hero.userData.phone.userData.glow;
    if (pg) { pg.material.color.set(conn > 0.5 ? '#ffb36b' : '#9fd0ff'); pg.material.opacity = 0.35 + 0.6 * conn; }
    if (hero.userData.phoneScreen) hero.userData.phoneScreen.material.color.setRGB(0.6 + 0.9 * conn, 0.75 + 0.2 * conn, 1.0 - 0.5 * conn).multiplyScalar(1.2);
    crowd.forEach(c => { const ang = c.a0 + c.v * lt / c.rr; c.p.position.set(Math.cos(ang) * c.rr, c.y, Math.sin(ang) * c.rr); c.p.rotation.y = -ang + (c.v > 0 ? 0 : Math.PI); c.p.pose(Math.abs(c.v) * lt / 1.5 * Math.PI * 2 + c.ph, { amt: 1 }); });

    // beam of content from the halo to the phone
    hero.updateMatrixWorld(true);
    if (hero.userData.phone) hero.userData.phone.getWorldPosition(ph); else ph.copy(hero.position);
    const src = q.set(Math.sin(t * 0.03) * 0, 11.0, 7.3);
    const arr = beamGeo.attributes.position.array;
    for (let i = 0; i < NB; i++) {
      const u = ((i / NB) + lt * 0.55) % 1;
      const mid = v.set((src.x + ph.x) / 2, Math.max(src.y, ph.y) + 1.4, (src.z + ph.z) / 2);
      const x = (1 - u) * (1 - u) * src.x + 2 * (1 - u) * u * mid.x + u * u * ph.x;
      const y = (1 - u) * (1 - u) * src.y + 2 * (1 - u) * u * mid.y + u * u * ph.y;
      const z = (1 - u) * (1 - u) * src.z + 2 * (1 - u) * u * mid.z + u * u * ph.z;
      arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z;
    }
    beamGeo.attributes.position.needsUpdate = true;
    beam.material.opacity = 0.9 * sstep(3.0, 3.6, lt) * (1 - sstep(5.6, 6.4, lt));

    // 3D display: aircraft leaves the screen toward the atrium
    box.setOn(ease.inOutCubic(range(lt, 0.4, 1.4)));
    box.updateMatrixWorld();
    J0.set(1.2, -0.3, -0.6).applyMatrix4(box.matrixWorld);
    J1.set(2.0, 1.4, 7.5).applyMatrix4(box.matrixWorld);
    const jk = ease.inOutSine(range(lt, 1.6, 5.2));
    jet.position.lerpVectors(J0, J1, jk);
    jet.position.y += Math.sin(jk * Math.PI) * 1.2;
    const dirv = v.copy(J1).sub(J0).normalize();
    jet.rotation.set(0, Math.atan2(-dirv.z, dirv.x), 0.25 * Math.sin(jk * Math.PI));
    jet.visible = lt > 1.5;
    trail.position.lerpVectors(J0, jet.position, 0.5); trail.scale.x = J0.distanceTo(jet.position); trail.rotation.set(0, Math.atan2(-dirv.z, dirv.x), 0);
    trail.material.opacity = 0.5 * sstep(1.8, 2.4, lt) * (1 - sstep(5.6, 6.6, lt));

    // camera: over his shoulder toward the halo, then a crane up and back to the whole atrium
    const hp = hero.position;
    a.set(hp.x + 1.35, Y_MEZZ + 2.3, hp.z + 2.2);
    b.set(-3.0, Y_MEZZ + 7.8, 20.5);
    const k = ease.inOutSine(range(lt, 4.3, 7.5));
    camera.position.lerpVectors(a, b, k);
    look.lerpVectors(v.set(-0.5, lerp(10.5, 7.8, sstep(1.6, 3.0, lt)), 0), q.set(-8.0, 8.5, 0), k);
    camera.lookAt(look);
    camera.fov = lerp(52, 56, k); camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    box.update(t, camera);

    const P = [new THREE.Vector3(-5.4, 14.3, 4.6), new THREE.Vector3(-15.2, Y_MEZZ + 5.6, 7.6), new THREE.Vector3(-9.4, Y_MEZZ - 0.6, 8.6)];
    pins.forEach((p, i) => {
      const sp = toScreen(P[i], camera);
      place(p, sp.x + 12, sp.y - 18, 'topleft');
      setFade(p, lt, [1.4, 4.4, 4.9][i] + 0.0, 7.2, { dy: 10, blur: 6 });
    });
    co.update(lt, 4.5, 7.25);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.5, 0.45, 1.1] };
}
