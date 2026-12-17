// 1:28 – 1:35.6  Penang: the new terminal's centralised check-in hall, designed with integrated media positions.
// Facts: terminal capacity 6.5m -> 12m passengers a year; 19,788 m2 commercial area, 13,641 m2 of it passenger-facing
// (Volume 1 v1.0, Figure 1.4; no current figure, so no count-up); construction 2024-2028;
// new main terminal building plus renovation of the existing terminal.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { glowSprite, ease, range, lerp, clamp, canvasTexture, noiseTexture, dust } from '../lib.js';
import { layer, mk, setFade, revealWords, splitWords, callout } from '../ui.js';
import { adScreen } from '../props.js';

// LED ribbon artwork: Penang at dusk (sea, Penang Hill, the city towers, the bridge) under a greeting
function bannerTexture() {
  return canvasTexture(4096, 640, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#16305f'); sky.addColorStop(0.45, '#6d78a8'); sky.addColorStop(0.72, '#f2a66a'); sky.addColorStop(1, '#ffd29a');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    const sun = c.createRadialGradient(w * 0.63, h * 0.74, 0, w * 0.63, h * 0.74, h * 0.9);
    sun.addColorStop(0, 'rgba(255,236,190,.95)'); sun.addColorStop(0.2, 'rgba(255,190,120,.45)'); sun.addColorStop(1, 'rgba(255,160,90,0)');
    c.fillStyle = sun; c.fillRect(0, 0, w, h);
    // Penang Hill: layered ridges
    const ridge = (y0, amp, col, seed) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 16) { const y = y0 - amp * (0.55 * Math.sin(x / 520 + seed) + 0.3 * Math.sin(x / 190 + seed * 2.3) + 0.15 * Math.sin(x / 70 + seed)); c.lineTo(x, y); } c.lineTo(w, h); c.closePath(); c.fillStyle = col; c.fill(); };
    ridge(h * 0.62, h * 0.16, 'rgba(70,72,110,.75)', 1.2);
    ridge(h * 0.7, h * 0.12, 'rgba(46,52,84,.9)', 3.1);
    // George Town skyline: towers including a tall cylindrical landmark
    let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let x = w * 0.08; x < w * 0.93; x += 26 + rnd() * 40) {
      const bh = h * (0.06 + rnd() * 0.16) * (x > w * 0.35 && x < w * 0.55 ? 1.5 : 1);
      c.fillStyle = `rgba(${28 + rnd() * 20},${30 + rnd() * 20},${54 + rnd() * 25},1)`;
      c.fillRect(x, h * 0.8 - bh, 22 + rnd() * 30, bh);
      for (let k = 0; k < bh / 14; k++) if (rnd() < 0.45) { c.fillStyle = 'rgba(255,214,150,.75)'; c.fillRect(x + 4 + rnd() * 14, h * 0.8 - bh + 6 + k * 14, 4, 5); }
    }
    c.fillStyle = '#26294a'; c.fillRect(w * 0.44, h * 0.8 - h * 0.42, 54, h * 0.42); c.beginPath(); c.ellipse(w * 0.44 + 27, h * 0.8 - h * 0.42, 34, 12, 0, 0, Math.PI * 2); c.fill();
    // the sea and the bridge
    const sea = c.createLinearGradient(0, h * 0.8, 0, h); sea.addColorStop(0, '#f0b07a'); sea.addColorStop(1, '#2c3d6e');
    c.fillStyle = sea; c.fillRect(0, h * 0.8, w, h * 0.2);
    c.strokeStyle = 'rgba(30,32,58,.95)'; c.lineWidth = 6; c.beginPath(); c.moveTo(w * 0.6, h * 0.86); c.lineTo(w, h * 0.83); c.stroke();
    for (const bx of [w * 0.72, w * 0.84]) { c.fillStyle = '#262a4c'; c.fillRect(bx, h * 0.7, 8, h * 0.15); c.lineWidth = 2; for (let k = 1; k < 7; k++) { c.beginPath(); c.moveTo(bx + 4, h * 0.71); c.lineTo(bx + 4 + k * 22, h * 0.85 - k * 0.6); c.moveTo(bx + 4, h * 0.71); c.lineTo(bx + 4 - k * 22, h * 0.85 + k * 0.4); c.stroke(); } }
    // greeting
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '300 64px Inter'; c.fillStyle = 'rgba(255,255,255,.92)'; c.fillText('W E L C O M E   T O', w * 0.5, h * 0.2);
    c.shadowColor = 'rgba(255,240,220,.8)'; c.shadowBlur = 30;
    c.font = "800 210px 'Inter Display'"; c.fillStyle = '#ffffff'; c.fillText('PENANG', w * 0.5, h * 0.47);
    c.shadowBlur = 0;
  }).tex;
}

function woodTexture() {
  const t = canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#b98a5e'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(60,32,12,.55)'; c.fillRect(x, 0, 5, h); c.fillStyle = 'rgba(255,225,180,.18)'; c.fillRect(x + 7, 0, 2, h); }
  }).tex;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export default async function penang(ctx) {
  const start = 87.0, end = 94.5;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.background = new THREE.Color('#1a1410');
  scene.fog = new THREE.Fog('#160f0a', 45, 130);
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 300);
  scene.add(new THREE.HemisphereLight('#ffe9d0', '#2a1e14', 0.5));
  const key = new THREE.DirectionalLight('#fff1dc', 0.9); key.position.set(-10, 20, 16); scene.add(key);

  // polished stone floor
  const ftex = noiseTexture(512, [138, 118, 98], 12, 5); ftex.repeat.set(24, 24);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 160), new THREE.MeshStandardMaterial({ color: '#ffffff', map: ftex, roughness: 0.3, metalness: 0.0, envMapIntensity: 0.3 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = -30; scene.add(floor);
  // timber slat ceiling with light coves
  const wt = woodTexture(); wt.repeat.set(30, 8);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(120, 160), new THREE.MeshStandardMaterial({ color: '#ffffff', map: wt, roughness: 0.7, envMapIntensity: 0.3 }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 14, -30); scene.add(ceil);
  const coveMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe6c4').multiplyScalar(1.25) });
  for (let i = 0; i < 9; i++) { const cv = new THREE.Mesh(new THREE.BoxGeometry(60, 0.12, 0.5), coveMat); cv.position.set(0, 13.9, 14 - i * 9); scene.add(cv); }
  // back wall (timber) carrying the LED ribbon
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 16), new THREE.MeshStandardMaterial({ color: '#8a6444', map: wt, roughness: 0.75 }));
  wall.position.set(0, 7, -44); scene.add(wall);

  const btex = bannerTexture(); btex.anisotropy = 8;
  const bannerMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: btex }, uTime: { value: 0 }, uOn: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float uTime, uOn; varying vec2 vUv;
      void main(){ vec3 c = texture2D(map, vUv).rgb;
        float px = step(0.12, fract(vUv.x*900.)) * step(0.12, fract(vUv.y*140.));            // LED pixel grid
        float sweep = smoothstep(0.06, 0., abs(vUv.x - fract(uTime*0.18)*1.4 + 0.2)) * 0.35;
        float wipe = smoothstep(0., 0.04, uOn*1.08 - abs(vUv.x - 0.5)*2.);                    // powers on from the centre
        gl_FragColor = vec4((c*(0.82 + 0.18*px) + sweep)*1.25*wipe, 1.); }`,
  });
  bannerMat.toneMapped = false;
  const bg = new THREE.PlaneGeometry(62, 9.7, 96, 1);
  { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.0045 * x * x); } }
  const banner = new THREE.Mesh(bg, bannerMat); banner.position.set(0, 8.6, -43.6); scene.add(banner);
  const bframe = new THREE.Mesh(new THREE.BoxGeometry(63.2, 0.35, 1.2), new THREE.MeshStandardMaterial({ color: '#2a2622', metalness: 0.6, roughness: 0.35 }));
  for (const y of [3.65, 13.55]) { const f = bframe.clone(); f.position.set(0, y, -43.4); scene.add(f); }
  const bglow = glowSprite('#ffc88a', 60, 0.0); bglow.position.set(0, 8.6, -43); scene.add(bglow);

  // check-in islands either side of the central concourse, each topped by a signage box with a media screen
  const counterTop = new THREE.MeshPhysicalMaterial({ color: '#d9d3ca', roughness: 0.25, clearcoat: 0.6, envMapIntensity: 0.6 });
  const counterFace = new THREE.MeshStandardMaterial({ color: '#cfc5b6', roughness: 0.5 });
  const signMat = new THREE.MeshStandardMaterial({ color: '#1c1f2a', roughness: 0.45, metalness: 0.4 });
  const screens = [], frames = [];
  const frameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff7a2e').multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false });
  const addFrame = (w, h, pos, rotY = 0) => {
    const g = new THREE.Group(); g.position.copy(pos); g.rotation.y = rotY; scene.add(g);
    const t = 0.12;
    for (const [x, y, ww, hh] of [[0, h / 2 + t, w + 4 * t, t], [0, -h / 2 - t, w + 4 * t, t], [w / 2 + t, 0, t, h + 2 * t], [-w / 2 - t, 0, t, h + 2 * t]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), frameMat); m.position.set(x, y, 0.05); g.add(m); }
    frames.push(g); return g;
  };
  let ad = 0;
  for (const side of [-1, 1]) for (const [xc, zc] of [[8.5, -6], [8.5, -26], [20, -12], [20, -32]]) {
    const x = side * xc;
    const isl = new THREE.Mesh(new RoundedBoxGeometry(3.2, 1.1, 14, 3, 0.12), counterFace); isl.position.set(x, 0.55, zc); scene.add(isl);
    const top = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.08, 14.2, 2, 0.04), counterTop); top.position.set(x, 1.12, zc); scene.add(top);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.4, 12.5), signMat); sign.position.set(x, 4.6, zc); scene.add(sign);
    for (const pz of [-5, 5]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 8), signMat); post.position.set(x, 2.9, zc + pz); scene.add(post); }
    // front-facing media screen on the island's head
    const sc = adScreen(2.6, 1.46, [2, 6, 3, 5, 0, 7, 8, 1][ad % 8], { px: 512, bezel: 0.05, depth: 0.12, intensity: 1.5, back: false, glow: false });
    sc.position.set(x, 4.6, zc + 6.32); scene.add(sc); screens.push(sc);
    addFrame(2.6, 1.46, new THREE.Vector3(x, 4.6, zc + 6.4));
    // self-service kiosks at the island head
    for (const dx of [-0.9, 0.9]) {
      const k = new THREE.Mesh(new RoundedBoxGeometry(0.55, 1.5, 0.4, 2, 0.06), counterTop); k.position.set(x + dx, 0.75, zc + 7.6); scene.add(k);
      const ks = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fd0ff').multiplyScalar(1.1) })); ks.position.set(x + dx, 1.32, zc + 7.81); ks.rotation.x = -0.35; scene.add(ks);
    }
    ad++;
  }
  // tall portrait screens on the columns lining the concourse
  for (const side of [-1, 1]) for (const z of [-2, -20]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 14, 24), new THREE.MeshStandardMaterial({ color: '#a89f92', roughness: 0.45 }));
    col.position.set(side * 14, 7, z); scene.add(col);
    const sc = adScreen(1.3, 2.3, [4, 7, 1, 8][(z === -2 ? 0 : 2) + (side > 0 ? 1 : 0)], { px: 512, bezel: 0.04, depth: 0.1, intensity: 1.5, back: false, glow: false });
    sc.position.set(side * 14, 2.6, z + 0.62); scene.add(sc); screens.push(sc);
    addFrame(1.3, 2.3, new THREE.Vector3(side * 14, 2.6, z + 0.7));
  }
  addFrame(62, 9.7, new THREE.Vector3(0, 8.6, -43.3)).scale.setScalar(1.0);

  // travellers: simple soft silhouettes at a distance for scale
  const ppl = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.24, 1.15, 4, 10), new THREE.MeshStandardMaterial({ color: '#3a3430', roughness: 0.9 }), 26);
  const o = new THREE.Object3D(); let pr = 3; const rnd = () => ((pr = (pr * 16807) % 2147483647) / 2147483647);
  const pp = []; for (let i = 0; i < 26; i++) pp.push({ x: (rnd() - 0.5) * 30, z: -6 - rnd() * 30, v: (rnd() - 0.5) * 1.4 });
  ppl.visible = false;
  const motes = dust(300, [40, 10, 40], '#ffe2bd', 0.04, 51); motes.position.set(0, 6, -20); scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(10,8,14,.86) 0%, rgba(10,8,14,.55) 34%, rgba(10,8,14,0) 58%), linear-gradient(180deg, rgba(10,8,14,.55), rgba(10,8,14,0) 22%)' });
  const title = mk(L, 'title', 'Penang terminal expansion<small>New main terminal and a renovated existing terminal · construction 2024–2028</small>', { top: '70px' });
  const stats = [
    { a: 6.5, b: 12, fmt: v => (Math.abs(v - Math.round(v)) < 0.05 ? Math.round(v) : v.toFixed(1)) + 'm', label: 'terminal capacity, passengers a year' },
    // commercial area: a single planned figure (the RFP gives no current one), so no count-up and no arrow
    { fixed: '19,788 m²', label: 'commercial area&nbsp;&nbsp;·&nbsp;&nbsp;<b style="font-weight:700;color:#ff8a3d">13,641 m²</b> passenger-facing' },
  ].map((s, i) => {
    const e = mk(L, '', `<div class="n" style="font:800 92px 'Inter Display';letter-spacing:-0.03em;line-height:1;white-space:nowrap;text-shadow:0 6px 36px rgba(0,0,0,.6)"></div><div style="font:500 32px Inter;color:#f1e6d8;margin-top:16px;text-shadow:0 2px 16px rgba(0,0,0,.9)">${s.label}</div>`,
      { left: `${i * 960}px`, width: '960px', textAlign: 'center', top: '640px' });
    e.n = e.querySelector('.n'); return { ...s, e };
  });
  const co = callout(L, 'Integrated media positions', 'Media designed into the new terminal', 'Starting with the centralised check-in hall', { style: { top: '650px' } });

  const look = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    bannerMat.uniforms.uTime.value = t;
    bannerMat.uniforms.uOn.value = ease.inOutCubic(range(lt, 0.15, 1.3));
    bglow.material.opacity = 0.18 * bannerMat.uniforms.uOn.value;
    screens.forEach(s => s.update(t));
    // camera: glide down the central concourse toward the welcome ribbon
    const k = ease.inOutSine(range(lt, 0, 7.5));
    camera.position.set(lerp(-1.0, 0.5, k), lerp(3.0, 4.2, k), lerp(12, -4, k));
    look.set(lerp(-0.5, 0.2, k), lerp(5.6, 6.6, k), -44);
    camera.lookAt(look);
    camera.rotation.z = lerp(0.01, -0.006, k);
    // media positions light up in sequence while the callout speaks to them
    frames.forEach((f, i) => { f.visible = lt > 3.8; });
    const pulse = clamp(range(lt, 3.9, 4.6)) * (1 - clamp(range(lt, 6.9, 7.4)));
    frameMat.opacity = pulse * (0.65 + 0.35 * Math.sin(lt * 6));
    pp.forEach((p, i) => { o.position.set(p.x + p.v * lt, 0.82, p.z); o.updateMatrix(); ppl.setMatrixAt(i, o.matrix); });
    ppl.instanceMatrix.needsUpdate = true;

    setFade(title, lt, 0.3, 7.3, { dy: 16, blur: 8 });
    stats.forEach((s, i) => {
      const tin = 0.8 + i * 0.35;
      setFade(s.e, lt, tin, 3.8, { dy: 24, blur: 8 });
      const p = ease.inOutCubic(range(lt, tin + 0.5, tin + 1.9));
      const ar = clamp(range(lt, tin + 0.35, tin + 0.7));
      if (s.fixed) { s.e.n.innerHTML = s.fixed; return; }
      s.e.n.innerHTML = `${s.fmt(s.a)} <span style="color:#ff8a3d;opacity:${ar.toFixed(3)}">→ ${s.fmt(lerp(s.a, s.b, p))}</span>`;
    });
    co.update(lt, 4.0, 7.3);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.5, 0.45, 1.05] };
}
