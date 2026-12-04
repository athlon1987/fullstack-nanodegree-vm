// 0:15 – 0:21  KLIA: glide beneath the canopy at blue hour; audience stats on glass cards.
import * as THREE from 'three';
import { backdrop, glowSprite, rng, ease, ep, range, sstep, lerp, noiseTexture, dust } from '../lib.js';
import { layer, mk, setFade, revealWords, splitWords, footnote } from '../ui.js';
import { buildCanopy, controlTower, tailFin } from '../klia.js';

export default async function klia(ctx) {
  const start = 15.0, end = 21.7;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.fog = new THREE.Fog('#2a3a66', 40, 210);
  scene.add(backdrop('#0c2a63', '#2a1726', '#ff8c4a', new THREE.Vector3(0, 0.0, -1), 1.1, 10));
  const camera = new THREE.PerspectiveCamera(52, 16 / 9, 0.1, 900);

  scene.add(new THREE.HemisphereLight('#9cc4ff', '#3a2414', 0.45));
  const sun = new THREE.DirectionalLight('#ffb27a', 2.6); sun.position.set(-20, 10, -60); scene.add(sun);
  const fill = new THREE.DirectionalLight('#7fb0ff', 0.8); fill.position.set(10, 20, 30); scene.add(fill);

  const canopy = buildCanopy({ nx: 5, nz: 10, S: 12, H0: 9, A: 4.2, z0: 6, skylight: 2.4 });
  scene.add(canopy);
  for (const [x, z] of [[0, -18], [-12, -42], [12, -66]]) { const p = new THREE.PointLight('#ffb070', 14, 30, 2); p.position.set(x, 7.5, z); scene.add(p); }

  // polished terrazzo floor with a soft mirror sheen
  const tex = noiseTexture(512, [70, 70, 78], 30, 9); tex.repeat.set(30, 30);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#2a303c', map: tex, roughness: 0.42, metalness: 0.0, envMapIntensity: 0.12 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = -100; scene.add(floor);
  // floor reflections of the skylights: faint mirrored strips
  const refl = canopy.clone(); refl.scale.y = -1; refl.traverse(o => { if (o.isMesh && o.material === canopy.userData.skyMat) o.material = new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fd2ff').multiplyScalar(0.35), transparent: true, opacity: 0.6, depthWrite: false }); else if (o.isMesh || o.isInstancedMesh || o.isSprite) o.visible = false; });
  scene.add(refl);

  // apron beyond the glass: tower, tails, lights
  const tower = controlTower(62); tower.position.set(-70, 0, -190); scene.add(tower);
  const r = rng(8);
  for (let i = 0; i < 5; i++) { const f = tailFin(i % 2 ? '#e9eef7' : '#dfe6f2'); f.position.set(-40 + i * 22, 0, -150 - r() * 30); f.scale.setScalar(1.2); f.rotation.y = Math.PI / 2 + (r() - 0.5) * 0.3; scene.add(f); }
  const pts = [];
  for (let i = 0; i < 300; i++) pts.push(new THREE.Vector3((r() - 0.5) * 400, 0.3 + r() * 3, -130 - r() * 120));
  scene.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts), new THREE.PointsMaterial({ color: '#ffcf8f', size: 1.0, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })));
  // glass curtain wall at the far end of the hall
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(64, 13), new THREE.MeshPhysicalMaterial({ color: '#7fb8ff', transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.0, envMapIntensity: 1.5, depthWrite: false }));
  glass.position.set(0, 6.5, -112); scene.add(glass);
  for (let i = -16; i <= 16; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 13, 0.15), new THREE.MeshStandardMaterial({ color: '#9aa4b8', metalness: 0.8, roughness: 0.3 })); m.position.set(i * 2, 6.5, -112); scene.add(m); }

  // people: soft silhouettes walking (simple capsules) to sell scale
  const people = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.22, 1.1, 4, 8), new THREE.MeshStandardMaterial({ color: '#232a3a', roughness: 0.8 }), 60);
  people.visible = false;
  const pp = [];
  for (let i = 0; i < 60; i++) pp.push({ x: (r() - 0.5) * 44, z: -10 - r() * 90, v: (r() - 0.5) * 2.4, s: 0.9 + r() * 0.25 });
  scene.add(people);
  const motes = dust(700, [50, 12, 120], '#ffd8a8', 0.05, 31); motes.position.set(0, 6, -50); scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'radial-gradient(ellipse 75% 50% at 50% 72%, rgba(2,8,24,.75), rgba(2,8,24,0) 75%), linear-gradient(rgba(2,8,24,.55), rgba(2,8,24,0) 26%)' });
  const title = mk(L, 'title', 'KLIA<small>Terminal 1 and Terminal 2</small>', { top: '66px', fontSize: '64px' });
  const cards = [
    { n: '63.4m', l: 'passengers in 2025', f: v => (v * 63.4).toFixed(1) + 'm', viz: 'spark' },
    { n: '72%', l: 'international', f: v => Math.round(v * 72) + '%', viz: 'bar', p: 0.72 },
    { n: '55 / 45', l: 'Malaysian / foreign residents', f: v => `${Math.round(v * 55)} / ${Math.round(v * 45)}`, viz: 'split' },
    { n: '3–4 hours', l: 'with us, kerb to gate', f: () => '3–4 hours', viz: 'clock', orange: true },
  ].map((c, i) => {
    const x = 150 + i * 412;
    const card = mk(L, 'glass', '', { left: `${x}px`, top: '560px', width: '384px', height: '250px' });
    const n = mk(L, '', c.n, { left: `${x + 34}px`, top: '600px', font: "800 66px 'Inter Display'", letterSpacing: '-0.03em', color: c.orange ? '#ff7a2e' : '#fff', whiteSpace: 'nowrap' });
    const l = mk(L, '', c.l, { left: `${x + 36}px`, top: '686px', font: '400 20px Inter', color: '#c8d6f0', whiteSpace: 'nowrap' });
    const viz = mk(L, '', '', { left: `${x + 36}px`, top: '740px', width: '312px', height: '40px' });
    if (c.viz === 'bar') viz.innerHTML = `<div style="height:8px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:14px"><div class="fill" style="height:8px;border-radius:4px;background:linear-gradient(90deg,#3a9bff,#9fe0ff);width:0"></div></div>`;
    if (c.viz === 'split') viz.innerHTML = `<div style="display:flex;gap:4px;margin-top:14px"><div class="a" style="height:8px;border-radius:4px;background:linear-gradient(90deg,#ff8a3d,#ffb36b);width:0"></div><div class="b" style="height:8px;border-radius:4px;background:linear-gradient(90deg,#3a9bff,#9fe0ff);width:0"></div></div>`;
    if (c.viz === 'spark') viz.innerHTML = `<svg width="312" height="40" viewBox="0 0 312 40"><path class="sp" d="M0 34 C 40 30, 60 28, 90 24 S 150 20, 180 16 S 250 10, 312 4" fill="none" stroke="#7cc4ff" stroke-width="3" stroke-linecap="round"/></svg>`;
    if (c.viz === 'clock') viz.innerHTML = `<div style="position:relative;height:8px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:14px"><div class="fill" style="height:8px;border-radius:4px;background:linear-gradient(90deg,#ff7a2e,#ffc078);width:0"></div></div><div style="display:flex;justify-content:space-between;font:500 13px Inter;color:#9fb3d8;margin-top:8px;letter-spacing:.08em"><span>KERB</span><span>GATE</span></div>`;
    return { ...c, card, n: n, l, viz, x };
  });
  const sp = cards[0].viz.querySelector('.sp');
  if (sp) { sp.style.strokeDasharray = '400'; }
  const line = mk(L, '', 'A large, international, high-dwell audience.', { left: '0', width: '1920px', textAlign: 'center', top: '868px', font: "700 44px 'Inter Display'", letterSpacing: '-0.015em', textShadow: '0 4px 30px rgba(0,8,30,.8)' });
  splitWords(line);
  const foot = footnote(L, 'Malaysia Airports passenger statistics and research, 2025.');

  const look = new THREE.Vector3();
  const o = new THREE.Object3D();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    const k = ease.inOutSine(range(lt, 0, 6.8));
    const intro = ease.outCubic(range(lt, 0, 1.4));
    camera.position.set(lerp(-6.6, -5.0, k), lerp(4.6, 3.2, k) + (1 - intro) * 6, lerp(12, -10, k));
    look.set(lerp(-3.5, -1.5, k), lerp(8.5, 6.2, k) + (1 - intro) * 4, camera.position.z - 30);
    camera.lookAt(look);
    camera.rotation.z = lerp(-0.04, 0.03, k);
    tower.userData.beacon.material.opacity = 0.4 + 0.6 * Math.max(0, Math.sin(t * 4));
    pp.forEach((p, i) => { o.position.set(p.x + p.v * lt, 0.77 * p.s, p.z); o.scale.setScalar(p.s); o.updateMatrix(); people.setMatrixAt(i, o.matrix); });
    people.instanceMatrix.needsUpdate = true;

    setFade(title, lt, 0.2, 5.75, { dy: 16, blur: 8 });
    cards.forEach((c, i) => {
      const tin = 0.9 + i * 0.42;
      setFade(c.card, lt, tin, 5.75, { dy: 40, blur: 0, scale: 0.04 });
      setFade(c.n, lt, tin + 0.12, 5.75, { dy: 20, blur: 8 });
      setFade(c.l, lt, tin + 0.22, 5.75, { dy: 14, blur: 6 });
      setFade(c.viz, lt, tin + 0.3, 5.75, { dy: 10, blur: 4 });
      const p = ease.outCubic(range(lt, tin + 0.1, tin + 1.2));
      c.n.textContent = c.f(p);
      const f = c.viz.querySelector('.fill');
      if (f) f.style.width = `${(c.p || 0.62) * 100 * ease.outCubic(range(lt, tin + 0.35, tin + 1.4))}%`;
      if (c.viz === 'split') { const q = ease.outCubic(range(lt, tin + 0.35, tin + 1.4)); c.viz.querySelector('.a').style.width = `${55 * q}%`; c.viz.querySelector('.b').style.width = `${45 * q - 1}%`; }
    });
    if (sp) sp.style.strokeDashoffset = `${400 * (1 - ease.outCubic(range(lt, 1.3, 2.4)))}`;
    revealWords(line, lt, 3.0, 5.75);
    foot.update(lt, 1.0, 5.75);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.5, 0.5, 0.95] };
}
