// 0:50 – 0:57  MOVE: tracking alongside an ad-wrapped Aerotrain, then down a glass aerobridge of screens.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { backdrop, glowSprite, rng, ease, range, sstep, lerp, noiseTexture, canvasTexture, dust, songketTexture } from '../lib.js';
import { layer, mk, callout } from '../ui.js';
import { adScreen } from '../props.js';
import { makeAd, screenMaterial } from '../ads.js';
import { airliner } from '../klia.js';

const SPLIT = 3.6; // seconds into the scene where we cut from train to aerobridge

export default async function move(ctx) {
  const start = 57.5, end = 64.5;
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

  // ================= PART B: glass aerobridge (along -z at x = 300)
  const B = new THREE.Group(); B.position.x = 300; scene.add(B);
  const BL = 70;
  const carpet = songketTexture(512, 'rgba(255,190,120,0.55)', '#5a1420');
  carpet.tex.wrapS = carpet.tex.wrapT = THREE.RepeatWrapping; carpet.tex.repeat.set(2, 20);
  const floorB = new THREE.Mesh(new THREE.PlaneGeometry(4.4, BL), new THREE.MeshStandardMaterial({ color: '#ffffff', map: carpet.tex, roughness: 0.85 }));
  floorB.rotation.x = -Math.PI / 2; floorB.position.z = -BL / 2 + 6; B.add(floorB);
  const slat = new THREE.MeshStandardMaterial({ color: '#3d4658', metalness: 0.6, roughness: 0.4 });
  for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.05, 0.18), slat); s.position.set(0, 3.2, 6 - i * 0.8); B.add(s); }
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9c8').multiplyScalar(3) })); d.rotation.x = Math.PI / 2; d.position.set(0, 3.17, 4 - i * 5); B.add(d); }
  const glassB = new THREE.MeshPhysicalMaterial({ color: '#8fbaff', transparent: true, opacity: 0.1, roughness: 0.05, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const gw = new THREE.Mesh(new THREE.PlaneGeometry(BL, 3.2), glassB); gw.rotation.y = -s * Math.PI / 2; gw.position.set(s * 2.2, 1.6, -BL / 2 + 6); B.add(gw);
    for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.2, 0.08), slat); m.position.set(s * 2.2, 1.6, 6 - i * 2); B.add(m); }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, BL), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb070').multiplyScalar(2) })); rail.position.set(s * 2.12, 0.05, -BL / 2 + 6); B.add(rail);
  }
  const bridgeScreens = [];
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1;
    const sc = adScreen(1.5, 2.5, [2, 6, 3, 5, 0, 7][i], { px: 512, bezel: 0.05, depth: 0.1, intensity: 1.7, back: false, glow: true });
    sc.position.set(s * 2.08, 1.55, -2 - i * 7); sc.rotation.y = -s * Math.PI / 2; B.add(sc); bridgeScreens.push(sc);
  }
  // aircraft door at the end: bright opening
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe8cc').multiplyScalar(4) }));
  door.position.set(0, 1.2, -BL + 6.2); B.add(door);
  const doorGlow = glowSprite('#ffd7a8', 10, 0.6); doorGlow.position.copy(door.position); B.add(doorGlow);
  // apron outside: aircraft tails and lights
  const r = rng(2);
  // aircraft parked nose-in at the neighbouring gates, either side of the bridge
  const planes = [];
  for (const [side, z, ac] of [[-1, -16, '#ff7a2e'], [1, -34, '#2fb4ff'], [-1, -54, '#ffb03a'], [1, -76, '#ff7a2e']]) {
    const a = airliner({ tail: '#14306b', accent: ac, cabin: 0.4 });
    a.position.set(side * 27, -4, z);
    a.rotation.y = side < 0 ? 0 : Math.PI; // nose points toward the bridge
    // night apron: tame the studio environment reflections so the white paint doesn't bloom
    a.traverse(o => { if (o.isMesh && o.material && 'envMapIntensity' in o.material) { o.material = o.material.clone(); o.material.envMapIntensity *= 0.35; if (o.material.color) o.material.color.multiplyScalar(0.62); if ('clearcoat' in o.material) { o.material.clearcoat = 0.15; o.material.clearcoatRoughness = 0.5; } o.material.roughness = Math.max(o.material.roughness, 0.5); } });
    B.add(a); planes.push(a);
  }
  const ap = [];
  for (let i = 0; i < 260; i++) ap.push(new THREE.Vector3((r() < 0.5 ? -1 : 1) * (8 + r() * 120), -2 + r() * 4, 20 - r() * 200));
  B.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(ap), new THREE.PointsMaterial({ color: '#ffc68a', size: 0.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  const groundB = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshLambertMaterial({ color: '#05080f' })); groundB.rotation.x = -Math.PI / 2; groundB.position.y = -4; B.add(groundB);

  const motes = dust(400, [20, 8, 60], '#bcd8ff', 0.04, 81); scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(1,5,16,.8), rgba(1,5,16,0) 42%)' });
  const co = callout(L, 'Move', 'The Aerotrain, The Aerobridges, The Walkways', 'Space that was never sold before: now in scope');

  const look = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    wrapAd.update(t); wrapAd2.update(t + 3);
    wraps.forEach(w => (w.uniforms.uTime.value = t));
    tunnelScreens.forEach(s => s.update(t));
    bridgeScreens.forEach(s => s.update(t));
    planes.forEach((p, i) => p.userData.beacons.forEach((b, j) => (b.material.opacity = Math.pow(Math.max(0, Math.sin(t * 5.5 + i * 1.7 + j * 2.1)), 6))));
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
      const k = ease.outCubic(range(lb, 0, 3.4));
      const z = 4 - 30 * k - lb * 1.5;
      camera.position.set(300 + Math.sin(lb * 1.3) * 0.08, 1.65 + Math.sin(lb * 6) * 0.015, z);
      look.set(300, 1.55, z - 20);
      camera.lookAt(look);
      camera.fov = lerp(58, 46, k); camera.updateProjectionMatrix();
      scene.fog.density = 0.006;
    }
    co.update(lt, 0.5, 6.75);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.75, 0.5, 1.35] };
}
