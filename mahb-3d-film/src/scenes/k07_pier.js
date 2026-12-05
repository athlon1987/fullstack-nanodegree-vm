// CONTACT PIER: timber-slat ceiling, granite floor, glass wall onto the apron. A business traveller rides the
// travelator; a synchronised digital corridor carries one story along the wall at his pace, and digital banners hang overhead.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { backdrop, glowSprite, ease, range, sstep, lerp, clamp, noiseTexture, canvasTexture, dust, toScreen, W, H } from '../lib.js';
import { layer, mk, setFade, place, callout, formatPin, statusKey } from '../ui.js';
import { adScreen } from '../props.js';
import { airliner } from '../klia.js';
import { person, crowdMember } from '../people.js';

function slats() {
  const t = canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#5a3a22'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { const g = c.createLinearGradient(x, 0, x + 12, 0); g.addColorStop(0, '#8a5d38'); g.addColorStop(0.5, '#b07a4b'); g.addColorStop(1, '#7a4f2e'); c.fillStyle = g; c.fillRect(x, 0, 11, h); }
  }).tex;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function granite() {
  const t = canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#8d9096'; c.fillRect(0, 0, w, h);
    let r = 9; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 9000; i++) { const v = rnd(); c.fillStyle = v < 0.45 ? 'rgba(40,42,48,.7)' : v < 0.8 ? 'rgba(230,230,232,.7)' : 'rgba(120,110,105,.6)'; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.2, 1 + rnd() * 2.2); }
    c.strokeStyle = 'rgba(60,60,66,.5)'; c.lineWidth = 2; c.strokeRect(0, 0, w, h);
  }).tex;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// the travelling story: a sky panorama with a brand message and an aircraft that keeps pace with the traveller
function corridorArt() {
  const bg = canvasTexture(2048, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1f5c'); g.addColorStop(0.55, '#1f4fb8'); g.addColorStop(0.86, '#e98a4e'); g.addColorStop(1, '#ffb070');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    // livery sweeps
    for (let i = 0; i < 4; i++) {
      const x = i * w / 4; const lg = c.createLinearGradient(x, 0, x + w * 0.18, 0);
      lg.addColorStop(0, 'rgba(255,190,120,0)'); lg.addColorStop(0.5, 'rgba(255,200,140,.22)'); lg.addColorStop(1, 'rgba(255,190,120,0)');
      c.fillStyle = lg; c.beginPath(); c.moveTo(x, h); c.lineTo(x + w * 0.1, 0); c.lineTo(x + w * 0.18, 0); c.lineTo(x + w * 0.08, h); c.fill();
    }
    // brand mark repeated along the run
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = "700 30px 'Inter Display'"; c.textBaseline = 'middle';
    for (let i = 0; i < 4; i++) { c.fillText('AURA AIRWAYS', i * w / 4 + w * 0.15, h * 0.86); }
    // top and bottom edge falloff
    const e = c.createLinearGradient(0, 0, 0, h); e.addColorStop(0, 'rgba(0,0,0,.35)'); e.addColorStop(0.08, 'rgba(0,0,0,0)'); e.addColorStop(0.94, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.3)');
    c.fillStyle = e; c.fillRect(0, 0, w, h);
  }).tex;
  bg.wrapS = THREE.RepeatWrapping;
  const st = canvasTexture(1536, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    // aircraft silhouette with a contrail
    const tr = c.createLinearGradient(0, 0, w * 0.55, 0); tr.addColorStop(0, 'rgba(255,255,255,0)'); tr.addColorStop(1, 'rgba(255,255,255,.85)');
    c.fillStyle = tr; c.fillRect(0, h * 0.66, w * 0.56, 8);
    c.save(); c.translate(w * 0.62, h * 0.67); c.scale(2.6, 2.6); c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(60, 0); c.quadraticCurveTo(70, -4, 60, -6); c.lineTo(-50, -5); c.lineTo(-62, -24); c.lineTo(-70, -24); c.lineTo(-64, -4); c.lineTo(-64, 4); c.lineTo(-70, 24); c.lineTo(-62, 24); c.lineTo(-50, 5); c.lineTo(60, 6); c.quadraticCurveTo(70, 4, 60, 0); c.fill();
    c.beginPath(); c.moveTo(14, -5); c.lineTo(-14, -60); c.lineTo(-24, -60); c.lineTo(-8, -5); c.fill(); c.beginPath(); c.moveTo(14, 5); c.lineTo(-14, 60); c.lineTo(-24, 60); c.lineTo(-8, 5); c.fill();
    c.restore();
    c.fillStyle = '#fff'; c.font = "800 74px 'Inter Display'"; c.fillText('Business class,', w * 0.06, h * 0.27);
    c.fillStyle = '#fff1e0'; c.fillText('all the way.', w * 0.06, h * 0.43);
  }).tex;
  return { bg, st };
}

export default async function pier(ctx) {
  const start = 57.0, end = 64.5;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.add(backdrop('#2a5aa8', '#f2a36b', '#ffd2a0', new THREE.Vector3(1, -0.02, -0.4), 0.9, 6));
  scene.fog = new THREE.Fog('#4a5a78', 50, 170);
  const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.05, 600);
  scene.add(new THREE.HemisphereLight('#ffe6cc', '#3a2e26', 0.55));
  const sun = new THREE.DirectionalLight('#ffd0a0', 1.4); sun.position.set(40, 18, -10); scene.add(sun);

  const ZL = 160, ZC = -60;
  // floor: mirror under speckled granite
  const mirror = new Reflector(new THREE.PlaneGeometry(16, ZL), { textureWidth: W / 2, textureHeight: H / 2, color: '#6d727c' });
  mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, 0, ZC); scene.add(mirror);
  const gt = granite(); gt.repeat.set(16 / 1.2, ZL / 1.2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, ZL), new THREE.MeshStandardMaterial({ color: '#ffffff', map: gt, roughness: 0.28, transparent: true, opacity: 0.72, envMapIntensity: 0.2 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.01, ZC); scene.add(floor);

  // ceiling: timber slats, rising toward the glass, with downlights
  const st = slats(); st.repeat.set(9, ZL / 4);
  const cg = new THREE.PlaneGeometry(16, ZL, 16, 1); cg.rotateX(Math.PI / 2);
  { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, 6.2 + Math.pow((x + 8) / 16, 1.6) * 3.2); } cg.computeVertexNormals(); }
  const ceil = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: '#ffffff', map: st, roughness: 0.7, side: THREE.DoubleSide, envMapIntensity: 0.3 }));
  ceil.position.z = ZC; scene.add(ceil);
  const dl = new THREE.InstancedMesh(new THREE.CircleGeometry(0.09, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2dc').multiplyScalar(3.2) }), 6 * 60);
  { const o = new THREE.Object3D(); let n = 0; for (let i = 0; i < 60; i++) for (let j = 0; j < 6; j++) { const x = -6.5 + j * 2.6; o.position.set(x, 6.2 + Math.pow((x + 8) / 16, 1.6) * 3.2 - 0.03, 8 - i * 2.6); o.rotation.set(Math.PI / 2, 0, 0); o.updateMatrix(); dl.setMatrixAt(n++, o.matrix); } }
  scene.add(dl);

  // glass wall (x = +8): mullions, transoms and the white tree struts
  const steel = new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.7, roughness: 0.3 });
  const white = new THREE.MeshStandardMaterial({ color: '#eef0f3', roughness: 0.35, metalness: 0.2 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ZL, 9.4), new THREE.MeshPhysicalMaterial({ color: '#9cc4ff', transparent: true, opacity: 0.1, roughness: 0.05, envMapIntensity: 1.0, depthWrite: false }));
  glass.rotation.y = -Math.PI / 2; glass.position.set(8, 4.7, ZC); scene.add(glass);
  for (let i = 0; i < 64; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 9.4, 0.18), steel); m.position.set(8, 4.7, 10 - i * 2.5); scene.add(m); }
  for (const y of [0.5, 3.2]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, ZL), steel); t.position.set(7.95, y, ZC); scene.add(t); }
  for (let i = 0; i < 12; i++) {
    const z = 4 - i * 12;
    for (const s of [-1, 1]) {
      const a = new THREE.Vector3(6.6, 0, z), b = new THREE.Vector3(7.6, 9.0, z + s * 3.8);
      const len = a.distanceTo(b);
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, len, 14), white);
      strut.position.copy(a).add(b).multiplyScalar(0.5); strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); scene.add(strut);
    }
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.5, 18), white); foot.position.set(6.6, 0.25, z); scene.add(foot);
  }
  // apron outside: aircraft at the gates, lights
  for (let i = 0; i < 4; i++) {
    const ap = airliner({ tail: ['#14306b', '#8a1d2a', '#14306b', '#1b5b3a'][i], accent: '#ff7a2e', cabin: 0.35 });
    ap.position.set(30, -1.2, -10 - i * 38); ap.rotation.y = Math.PI / 2 + 0.04; ap.scale.setScalar(0.9);
    ap.traverse(m => { if (m.isMesh && m.material && m.material.isMeshPhysicalMaterial) { m.material = m.material.clone(); m.material.clearcoat = 0.15; m.material.roughness = Math.max(0.5, m.material.roughness); m.material.envMapIntensity *= 0.4; } });
    scene.add(ap);
  }
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(200, 300), new THREE.MeshStandardMaterial({ color: '#3a3f48', roughness: 0.8 }));
  apron.rotation.x = -Math.PI / 2; apron.position.set(100, -1.25, -80); scene.add(apron);

  // inner wall (x = -8): gate fronts and the synchronised digital corridor
  const wallM = new THREE.MeshStandardMaterial({ color: '#d9d6cf', roughness: 0.6 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(ZL, 6.4), wallM); wall.rotation.y = Math.PI / 2; wall.position.set(-8, 3.2, ZC); scene.add(wall);
  const art = corridorArt();
  const corrMat = new THREE.ShaderMaterial({
    uniforms: { bg: { value: art.bg }, st: { value: art.st }, uZ: { value: 0 }, uT: { value: 0 }, uOn: { value: 0 } },
    vertexShader: `varying vec3 vW; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D bg, st; uniform float uZ, uT, uOn; varying vec3 vW; varying vec2 vUv;
      void main(){
        float y = (vW.y - 1.0)/3.4;
        vec3 c = pow(texture2D(bg, vec2(-vW.z/40. + uT*0.01, y)).rgb, vec3(2.2));
        // the story panel rides with the traveller: 14 m wide, centred just ahead of him
        vec2 su = vec2((uZ + 2.0 - vW.z)/15., y);
        vec4 s = texture2D(st, su);
        if (su.x < 0. || su.x > 1.) s.a = 0.;
        c = mix(c, vec3(1.), s.a*0.95);
        float px = 1.0;
        float on = smoothstep(0., 0.1, uOn*1.2 - vUv.y);
        gl_FragColor = vec4(mix(vec3(0.004,0.006,0.012), c*1.35*px, on), 1.); }`,
  });
  // one continuous, wall-mounted LED screen in a slim black bezel (z from +8 to -90, 3.4 m tall)
  const SZ0 = 8, SZ1 = -90, SY0 = 1.0, SY1 = 4.4;
  const housing = new THREE.Mesh(new RoundedBoxGeometry(0.16, SY1 - SY0 + 0.16, SZ0 - SZ1 + 0.16, 2, 0.04), new THREE.MeshStandardMaterial({ color: '#15171c', metalness: 0.6, roughness: 0.35 }));
  housing.position.set(-7.9, (SY0 + SY1) / 2, (SZ0 + SZ1) / 2); scene.add(housing);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(SZ0 - SZ1, SY1 - SY0), corrMat); sc.rotation.y = Math.PI / 2; sc.position.set(-7.81, (SY0 + SY1) / 2, (SZ0 + SZ1) / 2); scene.add(sc);
  // brushed trim lines above and below
  for (const y of [SY0 - 0.12, SY1 + 0.12]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, SZ0 - SZ1 + 0.2), steel); tr.position.set(-7.84, y, (SZ0 + SZ1) / 2); scene.add(tr); }
  const corrGlow = glowSprite('#7fb6ff', 10, 0.0);

  // travelators: two lanes with glass balustrades, centred at x = 2.6 and 4.6
  const tread = new THREE.MeshStandardMaterial({ color: '#2b2e35', roughness: 0.55, metalness: 0.4 });
  const glassB = new THREE.MeshPhysicalMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.16, roughness: 0.05, envMapIntensity: 1.2, depthWrite: false });
  const rail = new THREE.MeshStandardMaterial({ color: '#d7dbe2', metalness: 0.95, roughness: 0.15 });
  for (const xc of [2.6, 4.6]) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 120), tread); tr.position.set(xc, 0.06, -50); scene.add(tr);
    for (const s of [-1, 1]) {
      const g = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.95, 120), glassB); g.position.set(xc + s * 0.72, 0.6, -50); scene.add(g);
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 120), new THREE.MeshStandardMaterial({ color: '#16181c', roughness: 0.4 })); h.position.set(xc + s * 0.72, 1.1, -50); scene.add(h);
      const sk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 120), rail); sk.position.set(xc + s * 0.72, 0.12, -50); scene.add(sk);
    }
  }
  // hanging digital banners over the walkway (double-sided)
  const banners = [];
  [[-2.0, -8, 3], [0.2, -26, 7], [-2.2, -44, 4], [0.4, -62, 0], [-2.0, -80, 8]].forEach(([x, z, id], i) => {
    const b = adScreen(2.1, 3.9, id, { px: 600, bezel: 0.06, depth: 0.12, intensity: 1.45, back: true, glow: false });
    b.position.set(x, 6.7 + i * 0.05, z); b.rotation.y = 0.5; scene.add(b); banners.push(b);
    for (const dx of [-0.8, 0.8]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.5, 4), rail); c.position.set(x + dx * Math.cos(0.5), 9.9, z - dx * Math.sin(0.5)); scene.add(c); }
  });
  // gate-lounge seating by the glass
  const seatM = new THREE.MeshStandardMaterial({ color: '#2a2e36', roughness: 0.5, metalness: 0.3 });
  for (let i = 0; i < 6; i++) { const z = -4 - i * 9; const bench = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.45, 4.2, 2, 0.05), seatM); bench.position.set(6.9, 0.45, z); scene.add(bench); const back = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.5, 4.2, 2, 0.04), seatM); back.position.set(7.15, 0.85, z); scene.add(back); }

  // ---- people
  const hero = person({ bag: '#2b3038', suit: '#1b2436', tie: '#8a1f2f', phone: true });
  hero.rotation.y = Math.PI; scene.add(hero);
  const crowd = [];
  const add = (seed, x, z, dir, v, extra = {}) => { const p = crowdMember(seed); p.position.set(x, extra.y || 0, z); p.rotation.y = dir > 0 ? 0 : Math.PI; if (extra.ry !== undefined) p.rotation.y = extra.ry; scene.add(p); crowd.push({ p, x, z, dir, v, ph: seed * 2.1, ...extra }); };
  add(201, -3.0, -6, -1, 1.2); add(202, -1.2, -16, 1, 1.25); add(203, -4.6, -24, 1, 1.0); add(204, 0.2, -30, -1, 1.3); add(205, -2.4, -40, 1, 1.15);
  add(206, -5.4, -50, -1, 0.9); add(207, -0.6, -58, 1, 1.2); add(208, 4.6, -12, 1, 0.75, { ride: true }); add(209, 2.6, -22, -1, 0.75, { ride: true });
  add(210, 2.6, -36, -1, 0.75, { ride: true }); add(211, 4.6, -44, 1, 0.75, { ride: true });
  for (let i = 0; i < 7; i++) add(220 + i, 6.75, -2.5 - (i % 3) * 1.3 - Math.floor(i / 3) * 9, 0, 0, { sit: true, ry: -Math.PI / 2 });
  const motes = dust(400, [16, 8, 60], '#ffe0b8', 0.035, 71); motes.position.set(0, 4, -25); scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(2,6,18,.86) 0%, rgba(2,6,18,.5) 30%, rgba(2,6,18,0) 52%)' });
  const co = callout(L, 'Contact Pier', 'Content that moves with you', 'Synchronised digital corridors and hanging banners along the travelators');
  const pin = formatPin(L, 'Synchronised digital corridor');
  const pin2 = formatPin(L, 'Hanging digital banners');
  const sKey = statusKey(L);

  const look = new THREE.Vector3(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    banners.forEach(x => x.update(t));
    // traveller walks on the travelator: belt 0.75 m/s + his own 1.0 m/s
    const hz = 8 - 1.75 * lt;
    hero.position.set(2.6, 0.12, hz);
    const ph = lt * 1.0 / 1.5 * Math.PI * 2;
    const phone = sstep(3.9, 4.6, lt) * (1 - sstep(6.6, 7.2, lt));
    const turn = sstep(1.0, 1.8, lt) * (1 - sstep(3.6, 4.2, lt));
    hero.pose(ph, { amt: 1 - 0.55 * phone, look: 0.85 * turn, lookUp: 0.08 * turn, phoneUp: phone, t: lt });
    const scr = hero.userData.phoneScreen;
    if (scr) scr.material.color.setRGB(0.7 + 0.5 * phone, 0.75 + 0.1 * phone, 1.0 - 0.45 * phone).multiplyScalar(1.4);
    crowd.forEach(c => {
      if (c.sit) { c.p.pose(0, { amt: 0, sit: 1, look: 0.3 * Math.sin(t * 0.3 + c.ph), t: t + c.ph }); return; }
      c.p.position.z = c.z + (c.dir > 0 ? 1 : -1) * c.v * lt;
      c.p.position.y = c.ride ? 0.12 : 0;
      c.p.pose(c.ride ? 0 : c.v * lt / 1.5 * Math.PI * 2 + c.ph, { amt: c.ride ? 0 : 1, t: t + c.ph });
    });
    corrMat.uniforms.uZ.value = hz; corrMat.uniforms.uT.value = t; corrMat.uniforms.uOn.value = ease.inOutCubic(range(lt, 0.2, 1.4));

    // camera: behind his shoulder, then sliding out to travel beside him (the story stays level with him)
    const hp = hero.position;
    const k = ease.inOutSine(range(lt, 1.2, 4.2));
    a.set(hp.x + 0.5, 1.95, hp.z + 3.1);
    b.set(hp.x + 1.0, 2.05, hp.z + 3.4);
    camera.position.lerpVectors(a, b, k);
    const lk0 = v.set(-2.0, 2.6, hp.z - 16);
    look.lerpVectors(lk0, new THREE.Vector3(-5.5, 2.5, hp.z - 9), k);
    const late = ease.inOutSine(range(lt, 5.4, 7.5));
    camera.position.x += late * 0.9; camera.position.y += late * 0.6; camera.position.z -= late * 1.2;
    camera.lookAt(look);
    camera.fov = 46; camera.updateProjectionMatrix();

    const sp = toScreen(v.set(-7.8, 4.6, hz - 7), camera);
    place(pin, sp.x + 10, sp.y - 30, 'topleft');
    setFade(pin, lt, 1.6, 4.4, { dy: 10, blur: 6 });
    const sp2 = toScreen(v.set(0.6, 8.9, -26), camera);
    place(pin2, sp2.x + 30, sp2.y - 10, 'topleft');
    setFade(pin2, lt, 0.4, 1.9, { dy: 10, blur: 6 });
    setFade(sKey, lt, 0.4, 7.25, { dy: 0, blur: 0 });
    co.update(lt, 3.6, 7.25);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.5, 0.45, 1.1] };
}
