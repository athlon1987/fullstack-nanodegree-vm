// 0:15 – 0:21  KLIA: a slow push beneath the real KLIA canopy (photo: Malaysia Airports); audience stats on glass cards.
import * as THREE from 'three';
import { ease, range, lerp, loadTexture, dust } from '../lib.js';
import { layer, mk, setFade, revealWords, splitWords } from '../ui.js';

export default async function klia(ctx) {
  const start = 15.0, end = 21.7;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0a1226');
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 200);

  // The photograph as a gently curved 2.5D plate: the roof (top of frame) sits nearer the lens than the hall
  // floor, so a slow push-in opens up real parallax between canopy and horizon.
  const tex = await loadTexture('assets/photo_klia.jpg');
  const PH = 10, PW = PH * (1920 / 1020);
  const plateMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, uTime: { value: 0 }, uA: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec3 p = position;
      float t = smoothstep(0.35, 1.0, uv.y); p.z += t*t*0.55;                // roof bows toward camera
      gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float uTime, uA; varying vec2 vUv;
      void main(){ vec2 px = vec2(1./1920., 1./1020.); vec3 c = texture2D(map, vUv).rgb;
        vec3 bl = (texture2D(map, vUv+vec2(px.x,0.)).rgb + texture2D(map, vUv-vec2(px.x,0.)).rgb + texture2D(map, vUv+vec2(0.,px.y)).rgb + texture2D(map, vUv-vec2(0.,px.y)).rgb)*0.25;
        c = max(c + (c - bl)*0.9, 0.);                                        // unsharp mask: crisper timber battens
        c = pow(c, vec3(1.08));                                              // a touch more contrast
        c *= vec3(1.04, 1.0, 0.95);                                          // warm the timber
        float sky = smoothstep(0.45, 0.2, vUv.y) * smoothstep(0.25, 0.6, vUv.x); // daylight through the glass wall
        c += vec3(0.10, 0.09, 0.07) * sky * (0.75 + 0.25*sin(uTime*0.6));
        vec2 q = vUv - 0.5; c *= 1.0 - dot(q*vec2(0.9, 1.2), q*vec2(0.9, 1.2))*0.9; // vignette
        gl_FragColor = vec4(c*uA, 1.); }`,
  });
  plateMat.toneMapped = false;
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH, 64, 36), plateMat);
  scene.add(plate);
  // drifting dust in the shafts of light, in front of the plate for depth
  const motes = dust(500, [16, 9, 8], '#ffe2b8', 0.025, 31); motes.position.set(0, 0, 4); scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(2,8,24,.62), rgba(2,8,24,.18) 80%)' });
  const title = mk(L, 'title', 'KLIA<small>Terminal 1 and Terminal 2</small>', { top: '150px', fontSize: '92px', lineHeight: '1' });
  const cards = [
    { n: '63.4m', l: 'passengers in 2025', f: v => (v * 63.4).toFixed(1) + 'm', viz: 'spark' },
    { n: '72%', l: 'international', f: v => Math.round(v * 72) + '%', viz: 'bar', p: 0.72 },
    { n: '55 / 45', l: 'Malaysian / foreign residents', f: v => `${Math.round(v * 55)} / ${Math.round(v * 45)}`, viz: 'split' },
    { n: '3–4 hours', l: 'with us, kerb to gate', f: () => '3–4 hours', viz: 'clock', orange: true },
  ].map((c, i) => {
    const x = 130 + i * 422, Y = 400;
    const card = mk(L, 'glass', '', { left: `${x}px`, top: `${Y}px`, width: '396px', height: '262px', background: 'linear-gradient(135deg, rgba(12,30,68,.74), rgba(4,12,32,.62))' });
    const n = mk(L, '', c.n, { left: `${x + 34}px`, top: `${Y + 36}px`, font: "800 74px 'Inter Display'", letterSpacing: '-0.03em', color: c.orange ? '#ff7a2e' : '#fff', whiteSpace: 'nowrap' });
    const l = mk(L, '', c.l, { left: `${x + 36}px`, top: `${Y + 128}px`, font: '400 23px Inter', color: '#c8d6f0', whiteSpace: 'nowrap' });
    const viz = mk(L, '', '', { left: `${x + 36}px`, top: `${Y + 184}px`, width: '312px', height: '40px' });
    if (c.viz === 'bar') viz.innerHTML = `<div style="height:8px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:14px"><div class="fill" style="height:8px;border-radius:4px;background:linear-gradient(90deg,#3a9bff,#9fe0ff);width:0"></div></div>`;
    if (c.viz === 'split') viz.innerHTML = `<div style="display:flex;gap:4px;margin-top:14px"><div class="a" style="height:8px;border-radius:4px;background:linear-gradient(90deg,#ff8a3d,#ffb36b);width:0"></div><div class="b" style="height:8px;border-radius:4px;background:linear-gradient(90deg,#3a9bff,#9fe0ff);width:0"></div></div>`;
    if (c.viz === 'spark') viz.innerHTML = `<svg width="312" height="40" viewBox="0 0 312 40"><path class="sp" d="M0 34 C 40 30, 60 28, 90 24 S 150 20, 180 16 S 250 10, 312 4" fill="none" stroke="#7cc4ff" stroke-width="3" stroke-linecap="round"/></svg>`;
    if (c.viz === 'clock') viz.innerHTML = `<div style="position:relative;height:8px;border-radius:4px;background:rgba(255,255,255,.12);margin-top:14px"><div class="fill" style="height:8px;border-radius:4px;background:linear-gradient(90deg,#ff7a2e,#ffc078);width:0"></div></div><div style="display:flex;justify-content:space-between;font:500 13px Inter;color:#9fb3d8;margin-top:8px;letter-spacing:.08em"><span>KERB</span><span>GATE</span></div>`;
    return { ...c, card, n: n, l, viz, x };
  });
  const sp = cards[0].viz.querySelector('.sp');
  if (sp) { sp.style.strokeDasharray = '400'; }
  const line = mk(L, '', 'A large, international, high-dwell audience.', { left: '0', width: '1920px', textAlign: 'center', top: '730px', font: "700 58px 'Inter Display'", letterSpacing: '-0.015em', textShadow: '0 4px 30px rgba(0,8,30,.8)' });
  splitWords(line);

  const look = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    plateMat.uniforms.uTime.value = t;
    const k = ease.inOutSine(range(lt, 0, 6.7));
    const intro = ease.outCubic(range(lt, 0, 1.6));
    plateMat.uniforms.uA.value = (0.5 + 0.5 * intro) * 0.9;
    camera.position.set(lerp(-0.3, 0.25, k), lerp(0.35, 0.0, k), lerp(13.3, 11.9, k));
    look.set(lerp(-0.2, 0.2, k), lerp(0.45, 0.0, k), 0);
    camera.lookAt(look);
    camera.rotation.z = lerp(-0.012, 0.01, k);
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
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.35, 0.4, 0.97] };
}
