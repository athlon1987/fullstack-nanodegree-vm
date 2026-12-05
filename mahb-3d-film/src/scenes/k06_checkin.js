// CHECK-IN: the KLIA departure hall. A business traveller walks in beneath the canopy; above the check-in islands an
// anamorphic 3D display comes alive and a fragrance bursts out of the screen. Digital fascias run along every island.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { backdrop, glowSprite, ease, range, sstep, lerp, clamp, noiseTexture, canvasTexture, dust, toScreen, W, H } from '../lib.js';
import { layer, mk, setFade, place, callout, formatPin, statusKey } from '../ui.js';
import { buildCanopy } from '../klia.js';
import { adScreen } from '../props.js';
import { makeAd, screenMaterial } from '../ads.js';
import { anamorphicBox, perfumeBottle, petals } from '../formats.js';
import { person, crowdMember } from '../people.js';

function letterSign(ch) {
  return canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#f5a623'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1b1b1b'; c.font = "800 190px 'Inter Display'"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, w / 2, h / 2 + 10);
  }).tex;
}
function kioskUI() {
  return canvasTexture(256, 200, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d4fa8'); g.addColorStop(1, '#0a2f66'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.font = '700 30px Inter'; c.fillText('Self check-in', 20, 50);
    for (let i = 0; i < 3; i++) { c.fillStyle = i === 0 ? '#ff7a2e' : 'rgba(255,255,255,.85)'; c.fillRect(20, 80 + i * 38, w - 40, 26); }
  }).tex;
}

export default async function checkin(ctx) {
  const start = 49.5, end = 57.0;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.fog = new THREE.Fog('#1c2a4a', 40, 140);
  scene.add(backdrop('#0e2a5c', '#1d1a2c', '#ff9a5a', new THREE.Vector3(0, 0.02, -1), 0.7, 8));
  const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.05, 400);
  scene.add(new THREE.HemisphereLight('#ffe8cf', '#3a2c22', 0.42));
  const key = new THREE.DirectionalLight('#fff0dc', 1.0); key.position.set(-8, 20, 12); key.intensity = 0.75; scene.add(key);
  for (const [x, z] of [[-6, -4], [6, -16], [-6, -28], [18, -8], [-18, -20]]) { const p = new THREE.PointLight('#ffc48a', 10, 26, 2); p.position.set(x, 7.5, z); scene.add(p); }

  const canopy = buildCanopy({ nx: 5, nz: 6, S: 12, H0: 9, A: 4.2, z0: 6, skylight: 1.35 });
  scene.add(canopy);

  // polished stone floor: a real mirror under a translucent terrazzo layer
  const mirror = new Reflector(new THREE.PlaneGeometry(90, 110), { textureWidth: W / 2, textureHeight: H / 2, color: '#6c717a' });
  mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, 0, -25); scene.add(mirror);
  const ft = noiseTexture(512, [118, 114, 110], 14, 4); ft.repeat.set(26, 30);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 110), new THREE.MeshStandardMaterial({ color: '#ffffff', map: ft, roughness: 0.3, transparent: true, opacity: 0.8, envMapIntensity: 0.15 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.01, -25); scene.add(floor);
  // tile joints
  const jm = new THREE.MeshBasicMaterial({ color: '#8f8a84', transparent: true, opacity: 0.35 });
  for (let i = -15; i <= 15; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 110), jm); l.rotation.x = -Math.PI / 2; l.position.set(i * 3, 0.012, -25); scene.add(l); }

  // far end: glass wall onto the apron at blue hour, with an immersive LED wall above the departure gates
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(80, 14), new THREE.MeshPhysicalMaterial({ color: '#86b5ff', transparent: true, opacity: 0.1, roughness: 0.05, envMapIntensity: 1.2, depthWrite: false }));
  glass.position.set(0, 7, -62); scene.add(glass);
  const mull = new THREE.MeshStandardMaterial({ color: '#8c95a6', metalness: 0.8, roughness: 0.3 });
  for (let i = -20; i <= 20; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 14, 0.14), mull); m.position.set(i * 2, 7, -62); scene.add(m); }
  const bigWall = adScreen(26, 6.6, 4, { px: 1024, bezel: 0.12, depth: 0.3, intensity: 1.35, back: false, glow: true });
  bigWall.position.set(0, 6.0, -56); scene.add(bigWall);

  // check-in islands: counters both sides, a spine carrying digital fascias, a letter sign and a head screen
  const ads = [makeAd(2, 768, 264), makeAd(5, 768, 264), makeAd(3, 768, 264), makeAd(6, 768, 264)];
  const fasciaMats = ads.map(a => screenMaterial(a.tex, 1.45));
  const white = new THREE.MeshPhysicalMaterial({ color: '#eef0f2', roughness: 0.3, clearcoat: 0.5, envMapIntensity: 0.5 });
  const grey = new THREE.MeshStandardMaterial({ color: '#5e6470', roughness: 0.5, metalness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: '#23262d', roughness: 0.45, metalness: 0.4 });
  const monMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#bfe0ff').multiplyScalar(0.9) });
  const kTex = kioskUI();
  const kMat = new THREE.MeshBasicMaterial({ map: kTex });
  const heads = [];
  const ISL = [-18, -6, 6, 18];
  ISL.forEach((xc, ii) => {
    const z0 = -2, z1 = -26, zc = (z0 + z1) / 2, L = z0 - z1;
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.9, L), dark); spine.position.set(xc, 1.45, zc); scene.add(spine);
    for (const s of [-1, 1]) {
      // counters
      for (let k = 0; k < 7; k++) {
        const z = z0 - 1.8 - k * 3.2;
        const desk = new THREE.Mesh(new RoundedBoxGeometry(1.0, 1.05, 2.4, 2, 0.05), white); desk.position.set(xc + s * 1.25, 0.525, z); scene.add(desk);
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.35, 0.9), grey); belt.position.set(xc + s * 2.0, 0.18, z - 0.9); scene.add(belt);
        const mon = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), monMat); mon.position.set(xc + s * 1.0, 1.32, z + 0.5); mon.rotation.y = s * Math.PI / 2; scene.add(mon);
        // fascia panels on the spine above the counters
        const fp = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 1.0), fasciaMats[(k + ii + (s > 0 ? 1 : 0)) % 4]);
        fp.position.set(xc + s * 0.31, 2.35, z); fp.rotation.y = s * Math.PI / 2; scene.add(fp);
      }
    }
    // letter sign on the front of the spine
    const ls = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: letterSign('ABCD'[ii]), color: new THREE.Color(1.25, 1.25, 1.25) }));
    ls.position.set(xc, 3.4, z0 + 0.05); scene.add(ls);
    const lsb = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.12), dark); lsb.position.set(xc, 3.4, z0 - 0.02); scene.add(lsb);
    // head screen at the island front
    if (xc !== 6) {
      const hs = adScreen(2.0, 3.2, [8, 7, 0, 1][ii], { px: 600, bezel: 0.06, depth: 0.14, intensity: 1.45, back: false, glow: false });
      hs.position.set(xc, 4.9, z0 - 0.1); scene.add(hs); heads.push(hs);
    }
    // self-service kiosks in front of each island
    for (const dx of [-1.6, -0.55, 0.55, 1.6]) {
      const k = new THREE.Group(); k.position.set(xc + dx, 0, z0 + 2.2); scene.add(k);
      const ped = new THREE.Mesh(new RoundedBoxGeometry(0.5, 1.05, 0.42, 2, 0.06), white); ped.position.y = 0.525; k.add(ped);
      const top = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.42, 0.1, 2, 0.04), white); top.position.set(0, 1.22, 0.06); top.rotation.x = -0.45; k.add(top);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.32), kMat); scr.position.set(0, 1.245, 0.115); scr.rotation.x = -0.45; k.add(scr);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 0.43), dark); stripe.position.set(0.24, 0.52, 0); k.add(stripe);
    }
    // queue posts with belts
    const beltMat = new THREE.MeshBasicMaterial({ color: '#c3202f', side: THREE.DoubleSide }); const beltGeo = new THREE.PlaneGeometry(1.6, 0.05);
    for (let k = 0; k < 6; k++) {
      const z = z0 + 0.6 - k * 1.6;
      for (const s of [-1, 1]) {
        const x = xc + s * 3.4;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), mull); post.position.set(x, 0.475, z); scene.add(post);
        if (k > 0) { const b = new THREE.Mesh(beltGeo, beltMat); b.position.set(x, 0.9, z + 0.8); b.rotation.y = Math.PI / 2; scene.add(b); }
      }
    }
  });

  // THE 3D DISPLAY: an LED corner box riding on island C, showing a deep virtual room
  const box = anamorphicBox({ w: 5.6, h: 4.0, d: 7.0, faces: ['front', 'left'], kind: 'orchid', tint: '#ff8fc0' });
  box.position.set(6, 5.6, -5.5); scene.add(box);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 6.0), dark); plinth.position.set(6, 3.25, -5.5); scene.add(plinth);
  const bottle = perfumeBottle(); scene.add(bottle);
  const pet = petals(55, '#ff9cc6', 11); pet.scale.setScalar(1); pet.geometry.scale(0.55, 0.55, 0.55); scene.add(pet);
  const bottleGlow = glowSprite('#ff9cc6', 9, 0); scene.add(bottleGlow);

  // ---- the business traveller and the crowd
  const hero = person({ bag: '#2b3038', suit: '#1b2436', tie: '#8a1f2f' });
  hero.rotation.y = Math.PI; scene.add(hero);
  const crowd = [];
  const add = (seed, x, z, ry, v = 0) => { const p = crowdMember(seed); p.position.set(x, 0, z); p.rotation.y = ry; scene.add(p); crowd.push({ p, x, z, ry, v, ph: seed * 1.7 }); };
  // at the counters (facing the island)
  [[-6, -1], [-6, 1], [6, -1], [18, -1], [-18, 1], [18, 1]].forEach(([xc, s], i) => { for (let k = 0; k < 3; k++) add(30 + i * 5 + k, xc + s * 2.45, -3.2 - k * 3.2 - i * 0.7, s > 0 ? -Math.PI / 2 : Math.PI / 2); });
  // in the queues
  for (let k = 0; k < 4; k++) add(70 + k, -6 - 3.0 + (k % 2) * 0.4, 0.8 - k * 1.1, Math.PI);
  for (let k = 0; k < 3; k++) add(80 + k, 18 - 3.0, 0.4 - k * 1.2, Math.PI);
  // walkers in the aisles (v = metres per second along z)
  add(90, 1.6, -14, Math.PI, 1.15); add(91, 1.0, -30, 0, 1.2); add(92, -11.5, -6, Math.PI, 1.0); add(93, -12.6, -24, 0, 1.3); add(94, 11.8, -10, 0, 1.1); add(95, 12.6, -2, Math.PI, 1.25); add(96, -1.2, -40, 0, 1.2);
  // at the kiosks
  add(97, -6.55, 0.6, Math.PI); add(98, 17.45, 0.6, Math.PI); add(99, -17.45, 0.6, Math.PI);

  const motes = dust(500, [40, 10, 60], '#ffe0b8', 0.04, 61); motes.position.set(0, 5, -20); scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(2,6,18,.86) 0%, rgba(2,6,18,.5) 30%, rgba(2,6,18,0) 52%)' });
  const co = callout(L, 'Check-in', 'Where every journey starts', '3D digital displays and immersive screens above the check-in islands');
  const pin = formatPin(L, '3D digital display');
  const pinF = formatPin(L, 'Digital fascia screens');
  const sKey = statusKey(L);

  const look = new THREE.Vector3(), cp = new THREE.Vector3(), v = new THREE.Vector3();
  const B0 = new THREE.Vector3(5.2, 5.6, -6.5), B1 = new THREE.Vector3(2.9, 6.1, -1.4);
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    ads.forEach(a => a.update(t)); fasciaMats.forEach(m => { m.uniforms.uTime.value = t; });
    heads.forEach(h => h.update(t)); bigWall.update(t);

    // traveller
    const hz = 7.2 - 1.22 * lt;
    hero.position.set(-2.5, 0, hz);
    const ph = (7.2 - hz) / 1.5 * Math.PI * 2;
    const up = sstep(1.5, 2.6, lt) * (1 - sstep(5.6, 6.6, lt));
    hero.pose(ph, { amt: 1, look: -0.55 * up, lookUp: 0.42 * up, t: lt });
    crowd.forEach(c => {
      if (c.v) { const d = c.v * lt * (c.ry === 0 ? 1 : -1); c.p.position.z = c.z + d; c.p.pose(Math.abs(d) / 1.5 * Math.PI * 2 + c.ph, { amt: 1 }); }
      else c.p.pose(0, { amt: 0, look: 0.2 * Math.sin(t * 0.4 + c.ph), lookUp: 0.05, t: t + c.ph });
    });

    // 3D display: power on, then the fragrance breaks out through the corner
    box.setOn(ease.inOutCubic(range(lt, 0.3, 1.3)));
    const k = ease.outCubic(range(lt, 1.5, 3.3));
    bottle.position.lerpVectors(B0, B1, k);
    bottle.position.y += Math.sin(t * 1.3) * 0.12 * k;
    bottle.rotation.set(0.12 * Math.sin(t * 0.9), -0.9 + k * 1.2 + lt * 0.18, 0.18 * (1 - k) - 0.06);
    bottle.scale.setScalar(0.8 + 0.45 * k);
    bottle.visible = lt > 1.4;
    bottleGlow.position.copy(bottle.position); bottleGlow.material.opacity = 0.08 * k;
    pet.burst(Math.max(0, lt - 2.05) * 0.7, new THREE.Vector3(3.8, 6.0, -2.4), new THREE.Vector3(-0.8, 0.1, 1));
    pet.visible = lt > 2.05;

    // camera: over the traveller's shoulder, then lifting away to reveal the hall
    const hp = hero.position;
    const follow = cp.set(hp.x - 0.95 - 0.3 * sstep(0, 3.5, lt), 2.05 + 0.25 * sstep(0, 3.5, lt), hp.z + 3.4 + 0.5 * sstep(0, 3.5, lt));
    const w = ease.inOutSine(range(lt, 3.4, 7.5));
    camera.position.lerpVectors(follow, v.set(-8.6, 4.4, 9.5), w);
    const lf = new THREE.Vector3().lerpVectors(new THREE.Vector3(2.2, 4.3, -8), bottle.position, 0.45 * sstep(1.4, 3.0, lt));
    look.lerpVectors(lf, new THREE.Vector3(2.2, 4.2, -9), w);
    camera.lookAt(look);
    camera.rotation.z += 0.012 * Math.sin(lt * 0.9);
    camera.fov = lerp(46, 44, w); camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    box.update(t, camera);

    const sp = toScreen(v.set(8.8, 7.6, -2.0), camera);
    place(pin, sp.x + 18, sp.y - 20, 'topleft');
    setFade(pin, lt, 2.6, 7.2, { dy: 10, blur: 6 });
    const spF = toScreen(v.set(-5.7, 2.9, -7.4), camera);
    place(pinF, spF.x - 14, spF.y - 46, 'right');
    setFade(pinF, lt, 3.3, 7.2, { dy: 10, blur: 6 });
    setFade(sKey, lt, 1.0, 7.25, { dy: 0, blur: 0 });
    co.update(lt, 3.8, 7.25);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.55, 0.45, 1.05] };
}
