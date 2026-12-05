// Stylised travellers: a business traveller (suit, cabin bag, phone) and crowd variants, with a procedural walk cycle.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const lerp = (a, b, t) => a + (b - a) * t;

const cache = new Map();
let _pg;
function phoneGlowTex() {
  if (_pg) return _pg;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  _pg = new THREE.CanvasTexture(c); return _pg;
}
function mat(color, rough = 0.75, extra = {}) {
  const k = color + rough + JSON.stringify(extra);
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough, envMapIntensity: 0.6, ...extra }));
  return cache.get(k);
}
const G = {};
function geo(name, make) { if (!G[name]) G[name] = make(); return G[name]; }

function limb(r, len, m) {
  // capsule hanging down from its pivot
  const g = geo(`cap${r}_${len}`, () => { const c = new THREE.CapsuleGeometry(r, len, 4, 12); c.translate(0, -len / 2 - r * 0.4, 0); return c; });
  const mesh = new THREE.Mesh(g, m);
  return mesh;
}

// opts: { suit, trousers, shirt, skin, hair, top, hijab, bag, phone, scale, female }
export function person(opts = {}) {
  const o = {
    suit: '#1c2536', trousers: '#171c27', shirt: '#eef1f6', tie: '#7a1f2b', skin: '#b98462', hair: '#15110e', shoes: '#0b0b0d',
    bag: null, phone: false, hijab: null, female: false, top: null, scale: 1, ...opts,
  };
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const topCol = o.top || o.suit;
  const mTop = mat(topCol, o.top ? 0.85 : 0.62), mLeg = mat(o.trousers, 0.8), mSkin = mat(o.skin, 0.55), mShoe = mat(o.shoes, 0.35);

  const hips = new THREE.Group(); hips.position.y = 0.93; body.add(hips);
  const pelvis = new THREE.Mesh(geo('pelvis', () => new RoundedBoxGeometry(0.33, 0.2, 0.21, 3, 0.07)), mLeg); pelvis.position.y = 0.02; hips.add(pelvis);
  const legs = [];
  for (const s of [-1, 1]) {
    const thigh = new THREE.Group(); thigh.position.set(s * 0.095, -0.02, 0); hips.add(thigh);
    thigh.add(limb(0.072, 0.34, mLeg));
    const knee = new THREE.Group(); knee.position.y = -0.44; thigh.add(knee);
    knee.add(limb(0.058, 0.36, mLeg));
    const ankle = new THREE.Group(); ankle.position.y = -0.46; knee.add(ankle);
    const shoe = new THREE.Mesh(geo('shoe', () => new RoundedBoxGeometry(0.105, 0.075, 0.27, 2, 0.035)), mShoe); shoe.position.set(0, -0.02, 0.05); ankle.add(shoe);
    legs.push({ thigh, knee, ankle, s });
  }
  // long tunic / skirt for female variants
  if (o.female) {
    const sk = new THREE.Mesh(geo('skirt', () => new THREE.CylinderGeometry(0.2, 0.29, 0.62, 20, 1, true)), mat(topCol, 0.85, { side: THREE.DoubleSide }));
    sk.position.y = -0.22; hips.add(sk);
  }

  const torso = new THREE.Group(); torso.position.y = 0.08; hips.add(torso);
  const chest = new THREE.Mesh(geo('chest', () => { const c = new THREE.CapsuleGeometry(0.16, 0.3, 6, 16); c.scale(1.2, 1, 0.72); return c; }), mTop);
  chest.position.y = 0.29; torso.add(chest);
  if (!o.top) {
    // shirt V and tie
    const v = new THREE.Mesh(geo('vee', () => { const s = new THREE.Shape(); s.moveTo(-0.07, 0); s.lineTo(0.07, 0); s.lineTo(0, -0.2); s.closePath(); return new THREE.ShapeGeometry(s); }), mat(o.shirt, 0.6));
    v.position.set(0, 0.55, 0.118); v.rotation.x = -0.12; torso.add(v);
    const tie = new THREE.Mesh(geo('tie', () => new THREE.BoxGeometry(0.035, 0.17, 0.01)), mat(o.tie, 0.5)); tie.position.set(0, 0.47, 0.124); tie.rotation.x = -0.12; torso.add(tie);
    // lapel line / buttons
    const btn = new THREE.Mesh(geo('btn', () => new THREE.SphereGeometry(0.009, 8, 6)), mat('#0a0d14', 0.3)); btn.position.set(0, 0.32, 0.122); torso.add(btn);
  }
  const neck = new THREE.Mesh(geo('neck', () => new THREE.CylinderGeometry(0.05, 0.056, 0.1, 12)), mSkin); neck.position.y = 0.62; torso.add(neck);
  const head = new THREE.Group(); head.position.y = 0.76; torso.add(head);
  const skull = new THREE.Mesh(geo('skull', () => { const g = new THREE.SphereGeometry(0.104, 24, 18); g.scale(0.88, 1.1, 0.98); return g; }), mSkin); head.add(skull);
  // ears and nose for a readable profile
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(geo('ear', () => { const g = new THREE.SphereGeometry(0.024, 8, 6); g.scale(0.5, 1, 0.8); return g; }), mSkin); ear.position.set(s * 0.09, -0.005, 0); head.add(ear); }
  const nose = new THREE.Mesh(geo('nose', () => new THREE.ConeGeometry(0.016, 0.04, 8)), mSkin); nose.rotation.x = Math.PI / 2; nose.position.set(0, -0.01, 0.105); head.add(nose);
  if (o.hijab) {
    const hj = new THREE.Mesh(geo('hijab', () => { const g = new THREE.SphereGeometry(0.122, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.78); g.scale(0.95, 1.12, 1.02); return g; }), mat(o.hijab, 0.9));
    hj.position.set(0, 0.008, -0.012); head.add(hj);
    const drape = new THREE.Mesh(geo('drape', () => new THREE.CylinderGeometry(0.1, 0.25, 0.26, 24, 1, true)), mat(o.hijab, 0.9, { side: THREE.DoubleSide }));
    drape.position.set(0, 0.62, -0.01); torso.add(drape);
  } else {
    const hair = new THREE.Mesh(geo(o.female ? 'hairF' : 'hairM', () => {
      const g = new THREE.SphereGeometry(0.11, 24, 16, 0, Math.PI * 2, 0, o.female ? Math.PI * 0.75 : Math.PI * 0.56);
      g.scale(0.93, o.female ? 1.18 : 1.05, 1.04); return g;
    }), mat(o.hair, 0.8));
    hair.position.set(0, o.female ? 0.0 : 0.012, -0.012); hair.rotation.x = o.female ? -0.25 : -0.55; head.add(hair);
  }

  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.215, 0.5, 0); torso.add(sh);
    const ball = new THREE.Mesh(geo('shoulder', () => new THREE.SphereGeometry(0.07, 14, 10)), mTop); sh.add(ball);
    sh.add(limb(0.056, 0.24, mTop));
    const el = new THREE.Group(); el.position.y = -0.31; sh.add(el);
    el.add(limb(0.047, 0.22, mTop));
    const hand = new THREE.Mesh(geo('hand', () => { const g = new THREE.SphereGeometry(0.045, 12, 10); g.scale(0.8, 1.15, 0.6); return g; }), mSkin);
    hand.position.y = -0.31; el.add(hand);
    arms.push({ sh, el, hand, s });
  }

  // phone in the left hand (screen faces the traveller)
  let phone = null, phoneScreen = null;
  if (o.phone) {
    phone = new THREE.Group(); arms[0].hand.add(phone); phone.position.set(0.01, -0.03, 0.03);
    phone.add(new THREE.Mesh(geo('phoneBody', () => new RoundedBoxGeometry(0.075, 0.155, 0.01, 2, 0.006)), mat('#0e1117', 0.3, { metalness: 0.6 })));
    phoneScreen = new THREE.Mesh(geo('phoneScr', () => new THREE.PlaneGeometry(0.068, 0.145)), new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fd0ff') }));
    phoneScreen.position.z = 0.0056; phone.add(phoneScreen);
    const pg = new THREE.Sprite(new THREE.SpriteMaterial({ map: phoneGlowTex(), color: '#9fd0ff', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); pg.scale.setScalar(0.7); pg.position.z = 0.03; phone.add(pg); phone.userData.glow = pg;
  }

  // spinner cabin bag rolling beside the right hand
  let bag = null;
  if (o.bag) {
    bag = new THREE.Group(); root.add(bag);
    const shell = new THREE.Mesh(geo('bagShell', () => new RoundedBoxGeometry(0.24, 0.52, 0.37, 3, 0.04)), mat(o.bag, 0.35, { metalness: 0.35 }));
    shell.position.y = 0.33; bag.add(shell);
    const rib = mat('#000000', 0.6);
    for (const z of [-0.09, 0.09]) { const r = new THREE.Mesh(geo('bagRib', () => new THREE.BoxGeometry(0.245, 0.48, 0.012)), rib); r.position.set(0, 0.33, z); bag.add(r); }
    const steel = mat('#b8bec8', 0.3, { metalness: 0.9 });
    for (const z of [-0.05, 0.05]) { const rod = new THREE.Mesh(geo('bagRod', () => new THREE.CylinderGeometry(0.008, 0.008, 0.32, 6)), steel); rod.position.set(0, 0.74, z - 0.12); bag.add(rod); }
    const grip = new THREE.Mesh(geo('bagGrip', () => new THREE.BoxGeometry(0.035, 0.03, 0.13)), mat('#111111', 0.5)); grip.position.set(0, 0.9, -0.12); bag.add(grip);
    for (const x of [-0.08, 0.08]) for (const z of [-0.14, 0.14]) { const w = new THREE.Mesh(geo('bagWheel', () => new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10)), rib); w.rotation.z = Math.PI / 2; w.position.set(x, 0.03, z); bag.add(w); }
  }

  root.scale.setScalar(o.scale);
  root.traverse(m => { if (m.isMesh) { m.castShadow = false; } });

  // phase: walk-cycle angle (radians); amt: 0 standing … 1 walking; look: head yaw; phoneUp: 0..1 raises the phone
  root.userData = { phone, phoneScreen, bag, head, torso };
  root.pose = (phase, { amt = 1, look = 0, lookUp = 0, phoneUp = 0, sit = 0 } = {}) => {
    const A = 0.42 * amt;
    legs.forEach(({ thigh, knee, ankle, s }) => {
      const q = phase + (s > 0 ? Math.PI : 0);
      thigh.rotation.x = -A * Math.sin(q);
      knee.rotation.x = amt * (0.08 + 0.7 * Math.pow(Math.max(0, Math.cos(q)), 1.6));
      ankle.rotation.x = -knee.rotation.x * 0.35 + A * 0.4 * Math.sin(q);
    });
    hips.position.y = 0.93 + amt * 0.022 * Math.cos(2 * phase);
    hips.rotation.y = amt * 0.06 * Math.sin(phase);
    torso.rotation.y = -amt * 0.1 * Math.sin(phase);
    torso.rotation.x = 0.04 * amt;
    head.rotation.set(-lookUp - 0.04 * amt + phoneUp * 0.35, look + amt * 0.06 * Math.sin(phase), 0);
    arms.forEach(({ sh, el, s }) => {
      const q = phase + (s > 0 ? 0 : Math.PI);
      if (s > 0 && bag) { sh.rotation.set(-0.08, 0, 0.25); el.rotation.set(-0.05, 0, 0); return; }
      if (s < 0 && phone && phoneUp > 0) {
        sh.rotation.set(-0.35 * phoneUp - (1 - phoneUp) * A * 0.7 * Math.sin(q), 0, -0.08 + 0.18 * phoneUp);
        el.rotation.set(-1.45 * phoneUp - 0.25 * (1 - phoneUp), 0.0, -0.25 * phoneUp);
        return;
      }
      sh.rotation.set(-A * 0.75 * Math.sin(q), 0, s * 0.07);
      el.rotation.set(-0.22 - amt * 0.2 * Math.max(0, -Math.sin(q)), 0, 0);
    });
    if (phone) { phone.rotation.set(0.35 * phoneUp, 0, 0); phone.visible = phoneUp > 0.02; }
    if (sit) {
      legs.forEach(({ thigh, knee, ankle }) => { thigh.rotation.x = -1.45 * sit; knee.rotation.x = 1.4 * sit; ankle.rotation.x = 0; });
      hips.position.y = lerp(0.93, 0.47, sit);
      arms.forEach(({ sh, el, s }) => { if (!(s < 0 && phoneUp > 0)) { sh.rotation.set(-0.35 * sit, 0, s * 0.05); el.rotation.set(-0.9 * sit, 0, 0); } });
    }
    if (bag) { bag.position.set(0.38, 0, 0.17 + 0.015 * Math.sin(2 * phase) * amt); bag.rotation.set(0, 0, 0); }
  };
  root.pose(0, { amt: 0 });
  return root;
}

// a small crowd of varied travellers
const TOPS = ['#e9e4da', '#30486e', '#7a2b33', '#2f5a4a', '#c9a16b', '#53565e', '#d8d2c8', '#1f3552', '#8c6b9e', '#bf5b34'];
const LEGS = ['#1e2633', '#2b3a52', '#3d3a36', '#55504a', '#1a1a1a', '#6b7b8f'];
const SKIN = ['#b98462', '#8d5a3c', '#d5a888', '#a87250', '#e2b99a', '#7a4b31'];
const BAGS = ['#2a2f38', '#8a1d2a', '#c7ccd4', '#22446e', '#b7893f', null, null];
export function crowdMember(seed) {
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  rnd(); rnd();
  const female = rnd() < 0.45;
  const hijab = female && rnd() < 0.55 ? ['#e9dccf', '#3b4a63', '#c47e8a', '#2b2b2b', '#8fa7b8'][Math.floor(rnd() * 5)] : null;
  const suit = rnd() < 0.25;
  return person({
    female, hijab,
    top: suit ? null : TOPS[Math.floor(rnd() * TOPS.length)],
    suit: ['#1c2536', '#2b2f36', '#3a3f4a'][Math.floor(rnd() * 3)],
    trousers: LEGS[Math.floor(rnd() * LEGS.length)],
    skin: SKIN[Math.floor(rnd() * SKIN.length)],
    hair: ['#15110e', '#2a1d14', '#3b2a1e'][Math.floor(rnd() * 3)],
    bag: BAGS[Math.floor(rnd() * BAGS.length)],
    scale: 0.93 + rnd() * 0.12 - (female ? 0.05 : 0),
  });
}
