// 1:14 – 1:20  Build it with us: 21 light beams rise from the map of Malaysia; logo reveal.
import * as THREE from 'three';
import { backdrop, glowSprite, ease, range, sstep, lerp, dust } from '../lib.js';
import { layer, mk, setFade, revealWords, splitWords } from '../ui.js';
import { AIRPORTS, proj, buildMap, seaGrid } from './s04_beyond.js';

export default async function build(ctx) {
  const start = 111.7, end = 117.51;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.add(backdrop('#061a40', '#01030a', '#ff8a3d', new THREE.Vector3(0, 0.0, -1), 0.25, 30));
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 500);
  scene.add(new THREE.HemisphereLight('#8cbcff', '#020611', 0.4));
  const key = new THREE.DirectionalLight('#ffffff', 0.8); key.position.set(-8, 14, 10); scene.add(key);

  const map = await buildMap();
  scene.add(map);
  const sea = seaGrid(140, '#2a6cff'); sea.position.y = -0.02; scene.add(sea);

  const beamMat = (col) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { c: { value: new THREE.Color(col) }, uA: { value: 0 }, uT: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 c; uniform float uA, uT; varying vec2 vUv; void main(){ float f = pow(1. - vUv.y, 1.6); float pulse = 0.75 + 0.25*sin(uT*3. - vUv.y*12.);
      gl_FragColor = vec4(c*2.4*f*pulse*uA, f*uA); }`,
  });
  const beams = AIRPORTS.map(([name, la, lo, pax, kind], i) => {
    const p = proj(la, lo, map.userData.depth + 0.01);
    const h = kind === 'hub' ? 1.0 : kind === 'gw' ? 0.7 : 0.45; // seen from above: short beams read as glowing points
    const w = kind === 'hub' ? 0.13 : kind === 'gw' ? 0.08 : 0.05;
    const col = kind === 'hub' ? '#ffb03a' : kind === 'gw' ? '#8fd3ff' : '#3a9bff';
    const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w * 1.6, h, 16, 1, true), beamMat(col));
    m.geometry.translate(0, h / 2, 0);
    m.position.copy(p); scene.add(m);
    const base = glowSprite(col, kind === 'hub' ? 2.6 : 1.4, 0); base.position.copy(p); scene.add(base);
    return { m, base, t0: 0.4 + (kind === 'hub' ? 0 : 0.25 + i * 0.05) };
  });
  const motes = dust(600, [50, 18, 30], '#ffd2a0', 0.05, 121); motes.position.y = 5; scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'radial-gradient(ellipse 55% 45% at 50% 52%, rgba(1,5,16,.72), rgba(1,5,16,0) 80%)' });
  const big = mk(L, '', 'Build it with us.', { left: '0', width: '1920px', textAlign: 'center', top: '262px', font: "800 104px 'Inter Display'", letterSpacing: '-0.035em', textShadow: '0 6px 50px rgba(0,8,30,.8)' });
  splitWords(big);
  const facts = mk(L, '', '21 airports&nbsp;&nbsp;·&nbsp;&nbsp;3 packages', { left: '0', width: '1920px', textAlign: 'center', top: '400px', font: "700 50px 'Inter Display'", color: '#e8eef9', letterSpacing: '-0.01em', textShadow: '0 4px 30px rgba(0,8,30,.8)' });
  const due = mk(L, '', 'Proposals due 26 February 2027', { left: '0', width: '1920px', textAlign: 'center', top: '480px', font: "700 50px 'Inter Display'", color: '#ff7a2e', letterSpacing: '-0.01em', textShadow: '0 0 40px rgba(255,122,46,.35)' });
  const logoWrap = mk(L, '', '', { left: '760px', top: '610px', width: '400px', height: '211px' });
  logoWrap.innerHTML = `<img src="assets/logo.png" style="width:400px;display:block;opacity:.96">
    <div class="shine" style="position:absolute;inset:0;-webkit-mask-image:url(assets/logo.png);-webkit-mask-size:100% 100%;mask-image:url(assets/logo.png);mask-size:100% 100%;background:linear-gradient(105deg, rgba(255,255,255,0) 35%, rgba(255,236,200,1) 50%, rgba(255,255,255,0) 65%);background-size:300% 100%;"></div>`;
  const shine = logoWrap.querySelector('.shine');

  const look = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    const k = ease.outCubic(range(lt, 0, 5.8));
    // the map lies flat, seen from directly above (north up); the camera eases slowly upward
    camera.up.set(0, 0, -1);
    camera.position.set(0.25, lerp(24, 28, k), lerp(0.6, 0.2, k));
    look.set(0.25, 0, lerp(0.6, 0.2, k));
    camera.lookAt(look);
    beams.forEach(b => {
      const a = ease.outCubic(range(lt, b.t0, b.t0 + 0.9));
      b.m.scale.set(1, Math.max(0.001, a), 1);
      b.m.material.uniforms.uA.value = a * 0.9;
      b.m.material.uniforms.uT.value = t;
      b.base.material.opacity = a * 0.8;
    });
    revealWords(big, lt, 0.35, 99, 0.09, 0.9);
    setFade(facts, lt, 1.1, 99, { dy: 16, blur: 8 });
    setFade(due, lt, 1.6, 99, { dy: 16, blur: 8, scale: 0.05 });
    setFade(logoWrap, lt, 2.2, 99, { dy: 20, blur: 10, din: 1.0 });
    const sp = range(lt, 3.0, 4.4);
    shine.style.backgroundPosition = `${lerp(110, -10, sp)}% 0`;
    shine.style.opacity = sp > 0 && sp < 1 ? '1' : '0';
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.7, 0.5, 0.86] };
}
