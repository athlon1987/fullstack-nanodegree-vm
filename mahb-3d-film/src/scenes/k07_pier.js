// CONTACT PIER: timber-slat ceiling, granite floor, glass wall onto the apron. A business traveller rides the
// travelator; a wall-length LED screen runs a beach-holiday campaign whose headline keeps pace with him, and digital banners hang overhead.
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
// The corridor creative: a seamless tropical-beach panorama (sky, cumulus, jungle peaks, turquoise sea, sand, palms)
// with the campaign line riding alongside the traveller. Waves are animated in the screen shader.
const SHORE = u => 0.72 + 0.022 * Math.sin(2 * Math.PI * 3 * u) + 0.012 * Math.sin(2 * Math.PI * 7 * u + 1.0);
function corridorArt() {
  const bg = canvasTexture(6144, 512, (c, w, h) => {
    let r = 11; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    const wrap = (x, fn) => { for (const o of [-w, 0, w]) fn(x + o); };
    // sky
    const sky = c.createLinearGradient(0, 0, 0, h * 0.52); sky.addColorStop(0, '#1d64c8'); sky.addColorStop(0.55, '#4fa6ec'); sky.addColorStop(1, '#bfe7ff');
    c.fillStyle = sky; c.fillRect(0, 0, w, h * 0.52);
    // cumulus: puffs over a flat base, shaded from bright tops to a cool grey base
    for (let k = 0; k < 14; k++) {
      const cx = (k + rnd() * 0.6) / 14 * w, base = h * (0.2 + rnd() * 0.18), s = h * (0.045 + rnd() * 0.04), n = 10 + Math.floor(rnd() * 8);
      const puffs = []; for (let i = 0; i < n; i++) { const fx = (rnd() - 0.5) * 2; puffs.push([fx * s * 4.2, -s * (0.2 + (1 - fx * fx) * rnd() * 1.6), s * (0.6 + (1 - Math.abs(fx)) * rnd() * 0.9)]); }
      wrap(cx, x => {
        c.save(); c.beginPath(); c.rect(x - s * 8, 0, s * 16, base); c.clip();
        c.beginPath(); puffs.forEach(([dx, dy, pr]) => { c.moveTo(x + dx + pr, base + dy); c.arc(x + dx, base + dy, pr, 0, 7); }); c.clip();
        const top = base - s * 3.2, g = c.createLinearGradient(0, top, 0, base); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#f4f8fd'); g.addColorStop(1, '#bccbe0');
        c.fillStyle = g; c.fillRect(x - s * 8, top, s * 16, base - top);
        c.restore();
      });
    }
    // peaks: periodic ridgelines so the panorama tiles seamlessly
    const ridge = (base, amp, fr, ph, col, haze) => {
      c.beginPath(); c.moveTo(0, h * 0.52);
      for (let x = 0; x <= w; x += 4) { const u = x / w; let y = 0; fr.forEach((f, i) => { y += Math.pow(Math.abs(Math.sin(Math.PI * f * u + ph[i])), 1.6) * amp[i]; }); c.lineTo(x, h * (base - y)); }
      c.lineTo(w, h * 0.52); c.closePath();
      const g = c.createLinearGradient(0, h * (base - 0.25), 0, h * 0.52); g.addColorStop(0, col); g.addColorStop(1, haze); c.fillStyle = g; c.fill();
    };
    ridge(0.5, [0.14, 0.06, 0.03], [4, 11, 26], [0.3, 1.1, 2.0], '#6f9db4', '#a9d2e6');
    ridge(0.52, [0.2, 0.07, 0.025], [3, 9, 31], [1.2, 0.4, 0.7], '#2f7350', '#5d9e7c');
    // jungle texture on the near ridge
    for (let i = 0; i < 2600; i++) { const x = rnd() * w, y = h * (0.36 + rnd() * 0.16); c.fillStyle = `rgba(${20 + rnd() * 40},${80 + rnd() * 60},${40 + rnd() * 30},.35)`; c.beginPath(); c.arc(x, y, 2 + rnd() * 5, 0, 7); c.fill(); }
    // sea
    const sea = c.createLinearGradient(0, h * 0.5, 0, h * 0.76); sea.addColorStop(0, '#0b5aa3'); sea.addColorStop(0.35, '#0f8fc4'); sea.addColorStop(0.75, '#28c9cf'); sea.addColorStop(1, '#7ee6d6');
    c.fillStyle = sea; c.fillRect(0, h * 0.5, w, h * 0.27);
    c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 900; i++) { const y = h * (0.51 + Math.pow(rnd(), 1.4) * 0.2); c.fillRect(rnd() * w, y, 6 + rnd() * 22, 1.5); }
    // islets on the horizon
    for (let k = 0; k < 5; k++) { const x = (k + 0.5) / 5 * w + rnd() * 300, s = 30 + rnd() * 40; wrap(x, xx => { c.fillStyle = '#3d5f4a'; c.beginPath(); c.ellipse(xx, h * 0.52, s, s * 0.45, 0, Math.PI, 2 * Math.PI); c.fill(); }); }
    // sand below the shoreline
    c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 4) c.lineTo(x, h * SHORE(x / w)); c.lineTo(w, h); c.closePath();
    const sand = c.createLinearGradient(0, h * 0.7, 0, h); sand.addColorStop(0, '#d8c7a2'); sand.addColorStop(0.15, '#f6ead0'); sand.addColorStop(1, '#ead8b2'); c.fillStyle = sand; c.fill();
    for (let i = 0; i < 4000; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(180,150,100,.25)' : 'rgba(255,250,235,.3)'; c.fillRect(rnd() * w, h * (0.74 + rnd() * 0.26), 2, 2); }
    // rocks
    for (let k = 0; k < 9; k++) { const x = rnd() * w, y = h * (0.8 + rnd() * 0.12), s = 10 + rnd() * 16;
      wrap(x, xx => { const g = c.createLinearGradient(xx, y - s, xx + s, y); g.addColorStop(0, '#a59a86'); g.addColorStop(1, '#5d5446'); c.fillStyle = g; c.beginPath(); c.ellipse(xx, y, s * 1.3, s * 0.75, 0, Math.PI, 2 * Math.PI); c.fill(); }); }
    // palms with flowering shrubs at their feet
    const palm = (x, base, H0, lean) => {
      c.strokeStyle = '#6b4f33'; c.lineCap = 'round';
      const tx = x + lean * H0, ty = base - H0;
      for (let i = 0; i < 24; i++) { const t0 = i / 24, t1 = (i + 1) / 24; c.lineWidth = 16 - 8 * t0;
        const p = t => [x + lean * H0 * t * t, base - H0 * t]; const [a, b] = p(t0), [d, e] = p(t1);
        c.strokeStyle = i % 2 ? '#7c5c3c' : '#5e4329'; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
      for (let f = 0; f < 11; f++) {
        const ang = -Math.PI / 2 + (f / 10 - 0.5) * 3.4 + (rnd() - 0.5) * 0.2, len = H0 * (0.32 + rnd() * 0.12);
        const ex = tx + Math.cos(ang) * len, ey = ty + Math.sin(ang) * len * 0.6 + len * 0.35;
        const mx = tx + Math.cos(ang) * len * 0.5, my = ty + Math.sin(ang) * len * 0.5 - len * 0.12;
        c.strokeStyle = '#1f5a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
        for (let k = 1; k < 16; k++) { const t = k / 16, qx = (1 - t) * (1 - t) * tx + 2 * (1 - t) * t * mx + t * t * ex, qy = (1 - t) * (1 - t) * ty + 2 * (1 - t) * t * my + t * t * ey;
          const ll = len * 0.2 * Math.sin(Math.PI * Math.min(1, t * 1.1)); c.lineWidth = 4;
          for (const sd of [-1, 1]) { c.strokeStyle = sd > 0 ? '#2e8a3c' : '#1c6a2e'; c.beginPath(); c.moveTo(qx, qy); c.lineTo(qx + Math.cos(ang + sd * 1.2) * ll * 0.5, qy + ll); c.stroke(); } }
      }
    };
    const shrub = (x, base) => { for (let i = 0; i < 26; i++) { c.fillStyle = ['#1f6a34', '#2d8a41', '#174f29'][i % 3]; c.beginPath(); c.ellipse(x + (rnd() - 0.5) * 140, base - rnd() * 50, 20 + rnd() * 16, 9 + rnd() * 8, rnd() * 3, 0, 7); c.fill(); }
      for (let i = 0; i < 18; i++) { c.fillStyle = ['#ff4fa3', '#e3237e', '#ff8cc6'][i % 3]; c.beginPath(); c.arc(x + (rnd() - 0.5) * 120, base - 10 - rnd() * 45, 4 + rnd() * 4, 0, 7); c.fill(); } };
    for (let k = 0; k < 11; k++) {
      const x = (k + 0.2 + rnd() * 0.5) / 11 * w, base = h * (0.98 + rnd() * 0.05), H0 = h * (0.72 + rnd() * 0.4), lean = (rnd() < 0.5 ? -1 : 1) * (0.12 + rnd() * 0.2);
      wrap(x, xx => { palm(xx, base, H0, lean); shrub(xx, base + 8); });
    }
  }).tex;
  bg.wrapS = THREE.RepeatWrapping;
  const st = canvasTexture(1536, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.shadowColor = 'rgba(0,30,70,.55)'; c.shadowBlur = 24; c.shadowOffsetY = 4;
    c.fillStyle = '#ffffff'; c.font = "800 96px 'Inter Display'"; c.fillText('Island time.', w * 0.05, h * 0.3);
    c.font = "600 40px 'Inter Display'"; c.fillText('Langkawi, 55 minutes from KUL', w * 0.05, h * 0.42);
    c.fillStyle = '#ff7a2e'; c.beginPath(); c.roundRect(w * 0.05, h * 0.475, 250, 56, 28); c.fill();
    c.shadowBlur = 0; c.shadowOffsetY = 0; c.fillStyle = '#fff'; c.font = "700 28px 'Inter Display'"; c.fillText('Book at the gate', w * 0.05 + 22, h * 0.475 + 37);
    c.shadowColor = 'rgba(0,30,70,.55)'; c.shadowBlur = 14; c.font = "700 30px 'Inter Display'"; c.fillText('AURA  AIRWAYS', w * 0.05, h * 0.13);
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
        float u = -vW.z/42.;
        vec3 c = pow(texture2D(bg, vec2(u, y)).rgb, vec3(2.2));
        // surf: crests roll in toward the shoreline and wash up the sand
        float uu = fract(u);
        float shore = 1. - (0.72 + 0.022*sin(6.2832*3.*uu) + 0.012*sin(6.2832*7.*uu + 1.0));
        float foam = 0.;
        for (int k = 0; k < 2; k++) {
          float p = fract(uT*0.22 + float(k)*0.5 + 0.05*sin(uu*25. + float(k)*2.));
          float crest = shore + 0.055*(1. - p);
          float wob = 0.004*sin(uu*140. + float(k)*5.) + 0.002*sin(uu*410. + uT);
          float d = y - crest - wob;
          foam += (smoothstep(0.009, 0., abs(d)) + 0.35*smoothstep(0.03, 0., -d)*step(d, 0.)) * smoothstep(0., 0.25, p) * (0.8 + 0.2*sin(uu*1600. + float(k)));
        }
        float wash = 0.5 + 0.5*sin(uT*1.0);
        float swash = smoothstep(shore, shore - 0.004, y) * smoothstep(shore - 0.03*wash - 0.004, shore - 0.03*wash, y);
        float seaMask = step(shore - 0.004, y) * step(y, shore + 0.07);
        c = mix(c, vec3(0.97, 1., 1.), clamp(foam*seaMask, 0., 0.85));
        c = mix(c, vec3(0.75, 0.93, 0.95), swash*0.55);
        // campaign line rides with the traveller: 15 m wide, starting 5.5 m ahead of him
        vec2 su = vec2((uZ - 5.5 - vW.z)/15., y);
        vec4 s = texture2D(st, su);
        if (su.x < 0. || su.x > 1.) s.a = 0.;
        c = mix(c, pow(s.rgb, vec3(2.2)), s.a);
        float on = smoothstep(0., 0.1, uOn*1.2 - vUv.y);
        gl_FragColor = vec4(mix(vec3(0.004,0.006,0.012), c*1.25, on), 1.); }`,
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
  const ceilY = x => 6.2 + Math.pow((x + 8) / 16, 1.6) * 3.2;
  [[-1.4, -10, 3], [-1.4, -28, 7], [-1.4, -46, 4], [-1.4, -64, 2], [-1.4, -82, 8]].forEach(([x, z, id]) => {
    const BW = 3.2, BH = 1.8, BY = 5.0;
    const b = adScreen(BW, BH, id, { px: 768, bezel: 0.05, depth: 0.1, intensity: 1.35, back: true, glow: false });
    b.userData.mat.uniforms.uSheen.value = 0; b.position.set(x, BY, z); scene.add(b); banners.push(b);
    const top = BY + BH / 2 + 0.05;
    for (const dx of [-BW / 2 + 0.3, BW / 2 - 0.3]) {
      const yc = ceilY(x + dx), cl = yc - top;
      const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, cl, 6), rail); cab.position.set(x + dx, top + cl / 2, z - 0.05); scene.add(cab);
    }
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
    const sp2 = toScreen(v.set(0.2, 5.9, -28), camera);
    place(pin2, sp2.x + 30, sp2.y - 10, 'topleft');
    setFade(pin2, lt, 0.4, 1.9, { dy: 10, blur: 6 });
    setFade(sKey, lt, 0.4, 7.25, { dy: 0, blur: 0 });
    co.update(lt, 3.6, 7.25);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.5, 0.45, 1.1] };
}
