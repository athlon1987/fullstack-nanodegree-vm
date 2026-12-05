// AEROTRAIN: tracking alongside an ad-wrapped Aerotrain, then inside the car with the business traveller.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { backdrop, glowSprite, rng, ease, range, sstep, lerp, noiseTexture, canvasTexture, dust, songketTexture, toScreen } from '../lib.js';
import { layer, mk, callout, setFade, place, formatPin, statusKey } from '../ui.js';
import { adScreen } from '../props.js';
import { makeAd, screenMaterial } from '../ads.js';
import { person, crowdMember } from '../people.js';

const SPLIT = 3.6; // seconds into the scene where we cut from outside the train to inside the car

export default async function move(ctx) {
  const start = 64.5, end = 71.5;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.add(backdrop('#061633', '#010309', '#ff7a3a', new THREE.Vector3(0, -0.03, -1), 0.4, 30));
  scene.fog = new THREE.FogExp2('#061026', 0.012);
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 600);
  scene.add(new THREE.HemisphereLight('#8fb6ff', '#0a0a12', 0.5));
  const key = new THREE.DirectionalLight('#ffffff', 1.2); key.position.set(10, 12, 6); scene.add(key);

  // ================= PART A: Aerotrain tunnel (along -z at x = 0)
  const A = new THREE.Group(); scene.add(A);
  const TL = 420;
  const wallMat = new THREE.MeshStandardMaterial({ color: '#141b2a', roughness: 0.6, metalness: 0.3 });
  const floorA = new THREE.Mesh(new THREE.PlaneGeometry(24, TL), new THREE.MeshStandardMaterial({ color: '#0e131d', roughness: 0.35, metalness: 0.4, envMapIntensity: 0.4 }));
  floorA.rotation.x = -Math.PI / 2; floorA.position.z = -TL / 2 + 40; A.add(floorA);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(24, TL), wallMat); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 9, -TL / 2 + 40); A.add(ceil);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(TL, 9), wallMat); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 12, 4.5, -TL / 2 + 40); A.add(w); }
  // ceiling light bars
  const barMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#d8ecff').multiplyScalar(3) });
  const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(14, 0.08, 0.5), barMat, 70);
  { const o = new THREE.Object3D(); for (let i = 0; i < 70; i++) { o.position.set(0, 8.9, 40 - i * 6); o.updateMatrix(); bars.setMatrixAt(i, o.matrix); } }
  A.add(bars);
  // guideway beam + rail lights
  const guide = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.8, TL), new THREE.MeshStandardMaterial({ color: '#3a4256', roughness: 0.5, metalness: 0.4 })); guide.position.set(0, 0.4, -TL / 2 + 40); A.add(guide);
  const railLights = [];
  for (let i = 0; i < 140; i++) railLights.push(new THREE.Vector3(i % 2 ? 1.7 : -1.7, 0.82, 40 - i * 3));
  A.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(railLights), new THREE.PointsMaterial({ color: '#4aa8ff', size: 0.25, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  // wall-mounted digital panels lining the tunnel — space never sold before
  const tunnelScreens = [];
  for (let i = 0; i < 12; i++) {
    const s = i % 2 ? 1 : -1;
    const sc = adScreen(7.5, 4.2, [1, 8, 5, 3, 0, 6][i % 6], { px: 768, bezel: 0.12, depth: 0.2, intensity: 1.6, back: false, glow: false });
    sc.position.set(s * 11.85, 4.6, 10 - i * 16); sc.rotation.y = -s * Math.PI / 2; A.add(sc); tunnelScreens.push(sc);
  }

  // The Aerotrain: two coupled cars with ad wraps
  const train = new THREE.Group(); A.add(train);
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: '#e9edf4', metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.0 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#0c1830', metalness: 0.2, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.4 });
  const interior = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd8a8').multiplyScalar(1.1) });
  const wrapAd = makeAd(1, 1400, 260);
  const wrapAd2 = makeAd(8, 1400, 260);
  const wraps = [screenMaterial(wrapAd.tex, 1.3), screenMaterial(wrapAd2.tex, 1.3)];
  for (let c = 0; c < 2; c++) {
    const car = new THREE.Group(); car.position.z = -c * 12.2; train.add(car);
    const body = new THREE.Mesh(new RoundedBoxGeometry(3.0, 3.2, 11.8, 6, 0.75), bodyMat); body.position.y = 2.45; car.add(body);
    const win = new THREE.Mesh(new RoundedBoxGeometry(3.04, 1.15, 10.4, 3, 0.3), glassMat); win.position.y = 3.15; car.add(win);
    for (const s of [-1, 1]) {
      const inner = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 0.8), interior); inner.position.set(s * 1.4, 3.15, 0); inner.rotation.y = s * Math.PI / 2; car.add(inner);
      const wrap = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 1.55), wraps[c]); wrap.position.set(s * 1.515, 1.75, 0); wrap.rotation.y = s * Math.PI / 2; if (s < 0) wrap.scale.x = -1; car.add(wrap);
    }
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.06, 0.08, 11.2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff7a2e').multiplyScalar(2.5) })); stripe.position.y = 2.62; car.add(stripe);
  }
  for (const x of [-0.9, 0.9]) { const hl = glowSprite('#ffffff', 2.2, 0.9); hl.position.set(x, 1.6, 6.0); train.add(hl); }
  const nose = glowSprite('#9fd0ff', 9, 0.2); nose.position.set(0, 2.5, 7); train.add(nose);

  // ================= PART B: inside the Aerotrain car (along -z at x = 300)
  // The business traveller rides with other passengers; in-car screens above the windows,
  // a large screen on the end wall and tunnel panels streaking past outside.
  const B = new THREE.Group(); B.position.x = 300; scene.add(B);
  const CW = 1.5, CZ0 = 9, CZ1 = -13, CL = CZ0 - CZ1, CZM = (CZ0 + CZ1) / 2;
  const fl = noiseTexture(512, [70, 74, 82], 12, 9); fl.repeat.set(2, 14);
  const floorB = new THREE.Mesh(new THREE.PlaneGeometry(CW * 2, CL), new THREE.MeshStandardMaterial({ color: '#ffffff', map: fl, roughness: 0.4, metalness: 0.1, envMapIntensity: 0.5 }));
  floorB.rotation.x = -Math.PI / 2; floorB.position.z = CZM; B.add(floorB);
  const panel = new THREE.MeshStandardMaterial({ color: '#dfe4ec', roughness: 0.55, metalness: 0.05, envMapIntensity: 0.45 });
  const trim = new THREE.MeshStandardMaterial({ color: '#2a313d', roughness: 0.4, metalness: 0.5 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#e8edf5', roughness: 0.12, metalness: 1.0, envMapIntensity: 1.2 });
  const winGlass = new THREE.MeshPhysicalMaterial({ color: '#0b1424', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.32, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide });
  const screensB = [];
  for (const s of [-1, 1]) {
    const lower = new THREE.Mesh(new THREE.PlaneGeometry(CL, 0.86), panel); lower.rotation.y = -s * Math.PI / 2; lower.position.set(s * CW, 0.43, CZM); B.add(lower);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(CL, 1.1), winGlass); gl.rotation.y = -s * Math.PI / 2; gl.position.set(s * (CW + 0.02), 1.41, CZM); B.add(gl);
    const upper = new THREE.Mesh(new THREE.PlaneGeometry(CL, 0.14), panel); upper.rotation.y = -s * Math.PI / 2; upper.position.set(s * CW, 2.03, CZM); B.add(upper);
    // window pillars
    for (let z = CZ0 - 1; z > CZ1; z -= 2.6) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.12, 0.22), trim); pl.position.set(s * (CW - 0.02), 1.41, z); B.add(pl); }
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, CL), trim); sill.position.set(s * (CW - 0.04), 0.86, CZM); B.add(sill);
    // cove panel sloping up to the ceiling; in-car digital screens are set into it
    const cove = new THREE.Mesh(new THREE.PlaneGeometry(CL, 0.5), panel);
    cove.position.set(s * (CW - 0.2), 2.26, CZM); cove.rotation.set(0, -s * Math.PI / 2, 0); cove.rotateX(0.95); B.add(cove);
    for (let i = 0; i < 6; i++) {
      const sc = adScreen(1.25, 0.36, [3, 0, 5, 7, 2, 6][(i + (s > 0 ? 3 : 0)) % 6], { px: 640, bezel: 0.025, depth: 0.03, intensity: 1.35, back: false, glow: false });
      sc.position.set(s * (CW - 0.21), 2.26, CZ0 - 2.2 - i * 3.3); sc.rotation.set(0, -s * Math.PI / 2, 0); sc.rotateX(0.95); sc.translateZ(0.02); B.add(sc); screensB.push(sc);
    }
    // overhead grab rail
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, CL, 10), chrome); rail.rotation.x = Math.PI / 2; rail.position.set(s * 0.78, 1.98, CZM); B.add(rail);
  }
  const ceilB = new THREE.Mesh(new THREE.PlaneGeometry(2.2, CL), new THREE.MeshStandardMaterial({ color: '#8d95a3', roughness: 0.85, metalness: 0.0, envMapIntensity: 0.3 })); ceilB.rotation.x = Math.PI / 2; ceilB.position.set(0, 2.45, CZM); B.add(ceilB);
  const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4e6').multiplyScalar(1.6) });
  for (const x of [-0.5, 0.5]) { const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, CL - 1), ledMat); led.position.set(x, 2.44, CZM); B.add(led); }
  for (let z = CZ0 - 2.5; z > CZ1 + 1; z -= 3.4) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.45, 10), chrome); pole.position.set(0, 1.225, z); B.add(pole); }
  // end wall: a large screen and the next-stop sign
  const endWall = new THREE.Mesh(new THREE.PlaneGeometry(CW * 2, 2.45), panel); endWall.position.set(0, 1.225, CZ1); B.add(endWall);
  const bigB = adScreen(2.2, 1.24, 4, { px: 900, bezel: 0.04, depth: 0.05, intensity: 1.45, back: false, glow: false }); bigB.position.set(0, 1.3, CZ1 + 0.04); B.add(bigB); screensB.push(bigB);
  const sign = canvasTexture(1024, 96, (c, w, h) => {
    c.fillStyle = '#05070b'; c.fillRect(0, 0, w, h);
    c.font = '600 50px Inter, sans-serif'; c.textBaseline = 'middle'; c.fillStyle = '#ff8a2e';
    c.fillText('Next stop', 36, h / 2 + 2); c.fillStyle = '#ffffff'; c.fillText('Satellite Building', 300, h / 2 + 2);
  });
  const signM = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.16), new THREE.MeshBasicMaterial({ map: sign.tex, color: new THREE.Color(1.4, 1.4, 1.4) }));
  signM.position.set(0, 2.17, CZ1 + 0.03); B.add(signM);
  for (const z of [CZ0 - 3, CZM, CZ1 + 3]) { const pl = new THREE.PointLight('#ffeedd', 1.6, 8, 1.6); pl.position.set(0, 2.2, z); B.add(pl); }
  

  // the tunnel outside the windows, rushing past
  const tunnelB = new THREE.Group(); B.add(tunnelB);
  const twMat = new THREE.MeshStandardMaterial({ color: '#10151f', roughness: 0.7, metalness: 0.2 });
  const tlMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#cfe6ff').multiplyScalar(2.2) });
  const outScreens = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(220, 6), twMat); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 4.2, 1.5, -60); tunnelB.add(w);
    for (let i = 0; i < 40; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 1.6), tlMat); l.position.set(s * 4.15, 2.9, 40 - i * 5.5); tunnelB.add(l); }
    for (let i = 0; i < 9; i++) {
      const sc = adScreen(4.2, 2.36, [1, 8, 5, 3, 0, 6, 2, 7, 4][(i + (s > 0 ? 4 : 0)) % 9], { px: 512, bezel: 0.08, depth: 0.1, intensity: 1.5, back: false, glow: false });
      sc.position.set(s * 4.1, 1.5, 20 - i * 14); sc.rotation.y = -s * Math.PI / 2; tunnelB.add(sc); outScreens.push(sc);
    }
  }

  // passengers
  const heroB = person({ bag: '#2b3038', phone: true });
  heroB.position.set(0.32, 0, 3.4); heroB.rotation.y = Math.PI; B.add(heroB);
  const riders = [
    [11, -0.95, -0.6, 1.2], [23, 0.95, -2.2, -1.5], [37, -0.85, -5.0, 0.9], [52, 0.9, -6.6, -1.9],
    [64, -0.3, -9.0, 0.2], [71, 0.85, -10.4, -2.4], [88, -0.95, 1.6, 1.4],
  ].map(([seed, x, z, ry], i) => { const p = crowdMember(seed); p.position.set(x, 0, z); p.rotation.y = ry; B.add(p); return { p, seed, i }; });

  const motes = dust(400, [20, 8, 60], '#bcd8ff', 0.04, 81); scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(1,5,16,.8), rgba(1,5,16,0) 42%)' });
  const pinT = formatPin(L, 'Train wrap'), pinD = formatPin(L, 'Digital tunnel panels'), pinC = formatPin(L, 'In-car screens');
  const sKey = statusKey(L);
  const pv = new THREE.Vector3();
  const co = callout(L, 'Aerotrain', 'A captive audience on every ride', 'Full train wraps, in-car screens and digital tunnel panels');

  const look = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    wrapAd.update(t); wrapAd2.update(t + 3);
    wraps.forEach(w => (w.uniforms.uTime.value = t));
    tunnelScreens.forEach(s => s.update(t));
    screensB.forEach(s => s.update(t)); outScreens.forEach(s => s.update(t + 1.3));
    const partA = lt < SPLIT;
    A.visible = partA; B.visible = !partA;
    if (partA) {
      // train speed ramps up; camera tracks beside it then lets it pull away
      const speed = 22;
      const tz = -speed * lt - 0.5 * 6 * lt * lt * sstep(1.8, 3.6, lt);
      train.position.set(0, 0.8, tz);
      const lag = ease.inCubic(range(lt, 1.9, SPLIT)) * 22;
      const ca = ease.inOutSine(range(lt, 0, SPLIT));
      camera.position.set(lerp(7.5, 4.2, ca), lerp(2.2, 3.4, ca), tz + lerp(9, 3, ca) + lag);
      look.set(0, 2.4, tz + lerp(-1, -6, ca));
      camera.lookAt(look);
      camera.rotation.z += Math.sin(lt * 9) * 0.002;
      camera.fov = 40; camera.updateProjectionMatrix();
      scene.fog.density = 0.012;
    } else {
      const lb = lt - SPLIT;
      tunnelB.position.z = lb * 24;                   // the walls rush past at speed
      const sway = Math.sin(lb * 2.1) * 0.012;
      B.rotation.z = sway * 0.3;
      // the traveller glances up at the screen overhead, then to the big screen ahead
      const g1 = sstep(0.2, 1.2, lb) * (1 - sstep(2.0, 2.8, lb));
      heroB.pose(0, { amt: 0, look: -0.65 * g1, lookUp: 0.32 * g1 + 0.05, t: lb + 3 });
      riders.forEach(({ p, seed, i }) => p.pose(0, { amt: 0, look: 0.25 * Math.sin(lb * 0.7 + seed), phoneUp: i === 2 || i === 5 ? 1 : 0, t: lb + seed }));
      const k = ease.inOutSine(range(lb, 0, 3.4));
      camera.position.set(300 + lerp(-0.55, -0.35, k), 1.66 + Math.sin(lb * 5) * 0.006, lerp(5.6, 4.9, k));
      look.set(300 + lerp(0.25, 0.05, k), lerp(1.5, 1.42, k), -10);
      camera.lookAt(look);
      camera.rotation.z += sway;
      camera.fov = 52; camera.updateProjectionMatrix();
      scene.fog.density = 0.004;
    }
    co.update(lt, 0.5, 5.0);
    camera.updateMatrixWorld();
    if (partA) {
      const pt = toScreen(pv.set(1.6, train.position.y + 2.6, train.position.z - 3.5), camera); place(pinT, pt.x + 10, pt.y - 40, 'bottomleft');
      const camZ = camera.position.z;
      const ts = tunnelScreens.filter(s => s.position.x > 0 && s.position.z < camZ - 14).sort((a, b) => b.position.z - a.position.z)[0];
      if (ts) { const pd = toScreen(pv.set(ts.position.x - 0.2, 7.0, ts.position.z), camera); place(pinD, Math.min(pd.x - 10, 1840), pd.y - 8, 'right'); }
    } else {
      const pc = toScreen(pv.set(300 - 1.25, 2.45, 0.2), camera); place(pinC, pc.x + 30, pc.y + 20, 'topleft');
    }
    setFade(pinT, lt, 0.6, 3.4, { dy: 10, blur: 6 });
    setFade(pinD, lt, 1.2, 3.4, { dy: 10, blur: 6 });
    setFade(pinC, lt, SPLIT + 0.4, 6.9, { dy: 10, blur: 6 });
    setFade(sKey, lt, 0.5, 6.95, { dy: 0, blur: 0 });
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.75, 0.5, 1.35] };
}
