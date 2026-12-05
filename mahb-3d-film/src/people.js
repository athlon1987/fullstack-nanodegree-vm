// Realistic travellers: motion-captured, business-attire avatars from the Microsoft Rocketbox library (MIT licence),
// driven deterministically (every pose is a pure function of its inputs, so frames render identically in any order).
// API kept from the earlier procedural rig: person(opts) / crowdMember(seed) return a Group with
// .pose(phase, { amt, look, lookUp, phoneUp, sit, t }) and userData { phone, phoneScreen, bag, head, torso }.
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const BASE = 'assets/people/';
// a mixed airport crowd: business travellers, casual holiday-makers, sporty travellers and flight crew
const n = (p, a) => a.map(i => `${p}_${String(i).padStart(2, '0')}`);
export const STYLE = {
  business: { m: n('Business_Male', [1, 2, 3, 4, 5, 6, 7]), f: n('Business_Female', [1, 2, 3, 4]) },
  casual: { m: n('Male_Adult', [1, 2, 4, 6, 8, 9, 11, 12, 15, 16, 20]), f: n('Female_Adult', [1, 2, 4, 5, 6, 8, 13, 14, 17]) },
  sporty: { m: [...n('Male_Adult', [10, 17, 18]), 'Sports_Male_04'], f: ['Female_Adult_12', 'Sports_Female_02'] },
  crew: { m: ['Pilot_Male_01'], f: ['Pilot_Female_01'] },
};
export const MALE = STYLE.business.m, FEMALE = STYLE.business.f;
const ALL = Object.values(STYLE).flatMap(s => [...s.m, ...s.f]);
const ANIMS = { walk: 'walk_neutral_01', idle: 'idle_neutral_01', phone: 'cell_phone_textmessage', sit: 'sit_chair_idle_neutral_01' };
export const TUNE = { phoneT: { m: 6.0, f: 6.0 } };   // a moment in the texting clip where the phone is up
const STRIDE = 1.214;           // metres covered by one walk-clip cycle
const PHASE_M = 1.5;            // the scenes advance the phase by 2π per 1.5 m

const templates = {};           // name -> { model, sex }
const clips = { m: {}, f: {} };
let loaded = false;
const BLANK = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/axuwJ8AAAAASUVORK5CYII=';
const texCache = new Map();
const pending = [];
function tex(url) {
  if (texCache.has(url)) return texCache.get(url);
  const t = new THREE.Texture();
  pending.push(new THREE.TextureLoader().loadAsync(url).then(src => { t.image = src.image; t.needsUpdate = true; }));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(url, t);
  return t;
}

// pin a clip in place: remove the forward drift of the root but keep its sway and bob
function stripRoot(clip, forward) {
  clip.tracks = clip.tracks.filter(tr => !/Footsteps/.test(tr.name) && !/\.scale$/.test(tr.name));
  const tr = clip.tracks.find(t => t.name === 'Bip01.position');
  if (!tr) return clip;
  const v = tr.values, n = tr.times.length;
  const x0 = v[0], z0 = v[2], dx = v[3 * n - 3] - x0, dz = v[3 * n - 1] - z0;
  for (let i = 0; i < n; i++) {
    const k = forward ? tr.times[i] / clip.duration : 0;
    v[3 * i] -= x0 + dx * k; v[3 * i + 2] -= z0 + dz * k;
  }
  return clip;
}

// keep one arm still (hanging, from the idle clip) so the hand can hold a bag handle
function freezeArm(walk, idle, side) {
  const re = new RegExp(`^Bip01_${side}_(Clavicle|UpperArm|Forearm|Hand|Finger)`);
  const c = walk.clone();
  c.tracks = c.tracks.map(tr => {
    const bone = tr.name.split('.')[0];
    if (!re.test(bone) || !/quaternion$/.test(tr.name)) return tr;
    const src = idle.tracks.find(t => t.name === tr.name);
    if (!src) return tr;
    const q = Array.from(src.values.slice(0, 4));
    return new THREE.QuaternionKeyframeTrack(tr.name, [0, walk.duration], [...q, ...q]);
  });
  return c;
}

export async function loadPeople() {
  if (loaded) return;
  const mgr = new THREE.LoadingManager();
  mgr.setURLModifier(u => (/\.tga$/i.test(u) ? BLANK : u));
  const L = new FBXLoader(mgr);
  const load = u => new Promise((res, rej) => L.load(u, res, undefined, rej));
  const jobs = [];
  for (const sex of ['m', 'f']) for (const [k, a] of Object.entries(ANIMS)) {
    jobs.push(load(`${BASE}anim/${sex}_${a}.fbx`).then(g => { clips[sex][k] = stripRoot(g.animations[0], k === 'walk'); }));
  }
  for (const name of ALL) {
    jobs.push(load(`${BASE}${name}.fbx`).then(model => {
      const sex = /Female/.test(name) ? 'f' : 'm';
      model.children.filter(c => c.isLight).forEach(c => model.remove(c));
      model.traverse(o => {
        if (!o.isSkinnedMesh) return;
        o.frustumCulled = false; o.castShadow = false;
        const ms = [].concat(o.material).map(m => {
          const id = m.name.replace(/_(body|head|opacity|glasses|hat).*$/, '');
          const part = (m.name.match(/_(body|head|opacity|glasses|hat)/) || [])[1];
          if (!part) console.warn('people: unmapped material', name, m.name);
          if (part === 'opacity' || part === 'glasses') {
            const file = part === 'glasses' ? `${id}_glasses_opacity_color.png` : `${id}_opacity_color.png`;
            return new THREE.MeshStandardMaterial({ map: tex(BASE + file), alphaTest: 0.4, side: THREE.DoubleSide, roughness: part === 'glasses' ? 0.2 : 0.8, envMapIntensity: 0.5 });
          }
          return new THREE.MeshStandardMaterial({ map: tex(`${BASE}${id}_${part || 'body'}_color.jpg`), roughness: part === 'head' ? 0.6 : 0.8, envMapIntensity: 0.55 });
        });
        o.material = ms.length === 1 ? ms[0] : ms;
      });
      templates[name] = { model, sex };
    }));
  }
  await Promise.all(jobs);
  await Promise.all(pending);
  for (const sex of ['m', 'f']) clips[sex].walkBagR = freezeArm(clips[sex].walk, clips[sex].idle, 'R');
  loaded = true;
}

// ---------------------------------------------------------------- props
const cache = new Map();
function mat(color, rough = 0.75, extra = {}) {
  const k = color + rough + JSON.stringify(extra);
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough, envMapIntensity: 0.6, ...extra }));
  return cache.get(k);
}
const G = {};
function geo(name, make) { if (!G[name]) G[name] = make(); return G[name]; }
let _pg;
function phoneGlowTex() {
  if (_pg) return _pg;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  _pg = new THREE.CanvasTexture(c); return _pg;
}
function makePhone() {
  const phone = new THREE.Group();
  phone.add(new THREE.Mesh(geo('phoneBody', () => new RoundedBoxGeometry(0.072, 0.15, 0.009, 2, 0.004)), mat('#0e1117', 0.3, { metalness: 0.6 })));
  const phoneScreen = new THREE.Mesh(geo('phoneScr', () => new THREE.PlaneGeometry(0.066, 0.142)), new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fd0ff') }));
  phoneScreen.position.z = 0.0052; phone.add(phoneScreen);
  const pg = new THREE.Sprite(new THREE.SpriteMaterial({ map: phoneGlowTex(), color: '#9fd0ff', transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }));
  pg.scale.setScalar(0.45); pg.position.z = 0.03; phone.add(pg); phone.userData.glow = pg;
  return { phone, phoneScreen };
}
function makeBag(col) {
  const bag = new THREE.Group();
  const shell = new THREE.Mesh(geo('bagShell', () => new RoundedBoxGeometry(0.24, 0.52, 0.37, 3, 0.04)), mat(col, 0.35, { metalness: 0.35 }));
  shell.position.y = 0.33; bag.add(shell);
  const rib = mat('#000000', 0.6);
  for (const z of [-0.09, 0.09]) { const r = new THREE.Mesh(geo('bagRib', () => new THREE.BoxGeometry(0.245, 0.48, 0.012)), rib); r.position.set(0, 0.33, z); bag.add(r); }
  const steel = mat('#b8bec8', 0.3, { metalness: 0.9 });
  const handle = new THREE.Group(); bag.add(handle);
  const rods = [];
  for (const x of [-0.05, 0.05]) { const rod = new THREE.Mesh(geo('bagRod', () => { const g = new THREE.CylinderGeometry(0.007, 0.007, 1, 6); g.translate(0, -0.5, 0); return g; }), steel); rod.position.set(x, 0, 0); handle.add(rod); rods.push(rod); }
  const grip = new THREE.Mesh(geo('bagGrip', () => new THREE.BoxGeometry(0.13, 0.028, 0.032)), mat('#111111', 0.5)); handle.add(grip);
  for (const x of [-0.08, 0.08]) for (const z of [-0.14, 0.14]) { const w = new THREE.Mesh(geo('bagWheel', () => new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10)), rib); w.rotation.z = Math.PI / 2; w.position.set(x, 0.03, z); bag.add(w); }
  bag.userData = { handle, rods };
  return bag;
}

// ---------------------------------------------------------------- people
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler();

// opts: { avatar, female, bag (colour), phone, scale, seed }
export function person(opts = {}) {
  if (!loaded) throw new Error('loadPeople() must finish before person()');
  const o = { avatar: null, female: false, bag: null, phone: false, scale: 1, seed: 0, ...opts };
  const name = o.avatar || (o.female ? FEMALE[0] : MALE[1]);
  const tpl = templates[name];
  const sex = tpl.sex;
  const root = new THREE.Group();
  const model = SkeletonUtils.clone(tpl.model);
  model.scale.setScalar(0.01);
  root.add(model);
  const bone = n => model.getObjectByName(n);
  const head = bone('Bip01_Head'), neck = bone('Bip01_Neck'), spine = bone('Bip01_Spine2');
  const handL = bone('Bip01_L_Hand'), handR = bone('Bip01_R_Hand');

  const C = clips[sex];
  const mixer = new THREE.AnimationMixer(model);
  const act = {
    walk: mixer.clipAction(o.bag ? C.walkBagR : C.walk),
    idle: mixer.clipAction(C.idle),
    phone: mixer.clipAction(C.phone),
    sit: mixer.clipAction(C.sit),
  };
  for (const a of Object.values(act)) a.play();

  let phone = null, phoneScreen = null;
  if (o.phone) { ({ phone, phoneScreen } = makePhone()); root.add(phone); }
  let bag = null;
  if (o.bag) { bag = makeBag(o.bag); root.add(bag); }

  root.scale.setScalar(o.scale);
  root.userData = { phone, phoneScreen, bag, head, torso: spine, model };
  const idle0 = (o.seed * 2.37) % 8;

  const turn = (b, yaw, pitch) => {
    // rotate a bone about the character's own up / side axes
    b.parent.updateMatrixWorld(true);
    root.getWorldQuaternion(_q);
    _e.set(pitch, yaw, 0, 'YXZ'); _q2.setFromEuler(_e);
    const rq = _q.clone().multiply(_q2).multiply(_q.clone().invert());
    b.updateMatrixWorld(true);
    const bw = b.getWorldQuaternion(new THREE.Quaternion());
    b.parent.getWorldQuaternion(_q3);
    b.quaternion.copy(_q3.invert().multiply(rq.multiply(bw)));
  };

  // phase: walk-cycle angle (radians, 2π per 1.5 m); amt: 0 standing … 1 walking; look: head yaw; phoneUp: 0..1; sit: 0..1; t: seconds (idle breathing)
  root.pose = (phase, { amt = 1, look = 0, lookUp = 0, phoneUp = 0, sit = 0, t = 0 } = {}) => {
    const dist = phase / (Math.PI * 2) * PHASE_M;
    const cyc = ((dist / STRIDE) % 1 + 1) % 1;
    act.walk.time = cyc * act.walk.getClip().duration;
    act.idle.time = (idle0 + t * 0.6) % act.idle.getClip().duration;
    act.phone.time = TUNE.phoneT[sex] + 0.3 * Math.sin(t * 0.5 + idle0);
    act.sit.time = (idle0 * 2 + t * 0.8) % act.sit.getClip().duration;
    const ws = sit, wp = phoneUp * (1 - sit), ww = amt * (1 - phoneUp) * (1 - sit);
    const wi = Math.max(0, 1 - ws - wp - ww);
    act.walk.setEffectiveWeight(ww); act.idle.setEffectiveWeight(wi);
    act.phone.setEffectiveWeight(wp); act.sit.setEffectiveWeight(ws);
    mixer.update(0);
    if (look || lookUp) {
      turn(neck, look * 0.4, -lookUp * 0.4);
      turn(head, look * 0.6, -lookUp * 0.6);
    }
    if (phone || bag) root.updateMatrixWorld(true);
    if (phone) {
      phone.visible = phoneUp > 0.02;
      if (phone.visible) {
        // the texting clip holds the phone in the right hand; the screen is turned towards the eyes
        root.worldToLocal(handR.getWorldPosition(_v));
        root.worldToLocal(head.getWorldPosition(_v2));
        phone.position.copy(_v).add(new THREE.Vector3(-0.03, 0.035, 0.05));
        phone.lookAt(root.localToWorld(_v2.clone().add(new THREE.Vector3(0, 0.06, 0.1))));
      }
    }
    if (bag) {
      // the bag follows the right hand; while texting (or sitting) it is parked beside the traveller
      root.worldToLocal(handR.getWorldPosition(_v));
      const k = Math.min(1, phoneUp + sit);
      _v.lerp(_v2.set(-0.36, 0.82, 0.05), k);
      const gy = _v.y - 0.07;
      bag.position.set(_v.x + 0.03, 0, _v.z + 0.13);
      const { handle, rods } = bag.userData;
      handle.position.set(0, gy, -0.13);
      rods.forEach(r => { r.scale.y = Math.max(0.05, gy - 0.58); });
    }
  };
  root.pose(0, { amt: 0 });
  return root;
}

// opts.mix: relative weights of { business, casual, sporty, crew }
export function crowdMember(seed, mix = { business: 0.34, casual: 0.44, sporty: 0.18, crew: 0.04 }) {
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  rnd(); rnd();
  let u = rnd() * Object.values(mix).reduce((a, b) => a + b, 0), style = 'casual';
  for (const [k, w] of Object.entries(mix)) { if (u < w) { style = k; break; } u -= w; }
  const female = rnd() < 0.45;
  const list = STYLE[style][female ? 'f' : 'm'];
  const avatar = list[Math.floor(rnd() * list.length)];
  const bags = style === 'business' || style === 'crew' ? ['#2a2f38', '#22446e', '#3a3f48', null]
    : ['#8a1d2a', '#c7ccd4', '#b7893f', '#2e6d5a', '#d9663a', '#2a2f38', null, null];
  return person({ avatar, female, seed, bag: bags[Math.floor(rnd() * bags.length)], scale: 0.95 + rnd() * 0.07 });
}
