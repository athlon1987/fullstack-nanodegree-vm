// 0:07 – 0:15  Connecting Malaysia to the world: dot-matrix globe, flight arcs out of KLIA.
import * as THREE from 'three';
import { backdrop, glowSprite, rng, toScreen, ease, ep, range, sstep, lerp, clamp, latLonToVec3, loadJSON, dust } from '../lib.js';
import { layer, mk, setFade, revealWords, splitWords, place, footnote } from '../ui.js';

const KLIA = [2.743, 101.698];
const CITIES = [
  ['London', 51.47, -0.45, 'l'], ['Frankfurt', 50.04, 8.56, 'r'], ['Istanbul', 41.26, 28.74, 'r'], ['Riyadh', 24.96, 46.7, 'l'],
  ['Dubai', 25.25, 55.36, 'r'], ['Delhi', 28.56, 77.1, 'r'], ['Shanghai', 31.14, 121.81, 'l'], ['Seoul', 37.46, 126.44, 'l'],
  ['Tokyo', 35.55, 139.78, 'r'], ['Taipei', 25.08, 121.23, 'r'], ['Manila', 14.51, 121.02, 'r'], ['Jakarta', -6.13, 106.66, 'r'],
  ['Perth', -31.94, 115.97, 'r'], ['Sydney', -33.94, 151.18, 'r'],
];
const R = 5;

export default async function globe(ctx) {
  const start = 7.2, end = 15.0;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.add(backdrop('#06173a', '#010309', '#1a56c4', new THREE.Vector3(0.2, 0.3, -1), 0.35, 3));
  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 900);

  // starfield
  {
    const r = rng(99), n = 2500, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(150 + r() * 100); p.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#9fc0ff', size: 0.5, transparent: true, opacity: 0.55, depthWrite: false })));
  }

  scene.add(new THREE.HemisphereLight('#8cbcff', '#000000', 0.6));
  const sun = new THREE.DirectionalLight('#ffffff', 1.4); sun.position.set(-20, 18, 30); scene.add(sun);

  const earth = new THREE.Group(); scene.add(earth);
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshPhysicalMaterial({ color: '#03102a', roughness: 0.7, metalness: 0.0, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.08 })));
  // fresnel rim + outer atmosphere
  const rimMat = new THREE.ShaderMaterial({
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    uniforms: { c: { value: new THREE.Color('#3d9bff') } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1. - max(dot(vN, vV),0.), 5.0); gl_FragColor = vec4(c*f*0.55, f); }`,
  });
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.003, 96, 64), rimMat));
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.16, 96, 64), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    uniforms: { c: { value: new THREE.Color('#2f7dff') } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float d = dot(-vN, vV); float f = pow(smoothstep(0.0, 0.52, d), 7.0); gl_FragColor = vec4(c*f*0.7, f); }`,
  }));
  earth.add(atmo);

  // land dots
  const dots = await loadJSON('assets/globe_dots.json');
  const dg = new THREE.CircleGeometry(0.026, 6);
  const dm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 1, depthWrite: false });
  const im = new THREE.InstancedMesh(dg, dm, dots.length);
  const o = new THREE.Object3D(), col = new THREE.Color(), r = rng(4);
  const isMY = (la, lo) => (la > 0.8 && la < 7.5 && lo > 99.5 && lo < 104.5) || (la > 0.8 && la < 7.5 && lo > 109.5 && lo < 119.5 && !(la < 4.2 && lo > 114.2 && lo < 115.4 && la > 4.0));
  dots.forEach(([la, lo], i) => {
    const p = latLonToVec3(la, lo, R * 1.002);
    o.position.copy(p); o.lookAt(p.clone().multiplyScalar(2)); o.updateMatrix();
    im.setMatrixAt(i, o.matrix);
    if (isMY(la, lo)) col.set('#ff8a3d').multiplyScalar(2.2);
    else col.set('#3d78d8').multiplyScalar(0.55 + r() * 0.5);
    im.setColorAt(i, col);
  });
  earth.add(im);

  // KLIA beacon
  const kp = latLonToVec3(KLIA[0], KLIA[1], R * 1.004);
  const kGlow = glowSprite('#ff8a3d', 1.1, 1); kGlow.position.copy(kp); earth.add(kGlow);
  const kCore = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd0a0').multiplyScalar(3) })); kCore.position.copy(kp); earth.add(kCore);
  const ringMat = () => new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a3d').multiplyScalar(2), transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const kRings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), ringMat()); m.position.copy(kp); m.lookAt(kp.clone().multiplyScalar(2)); earth.add(m); return m; });

  // arcs
  const a0 = latLonToVec3(KLIA[0], KLIA[1], 1);
  const arcs = CITIES.map(([name, la, lo, side], i) => {
    const b0 = latLonToVec3(la, lo, 1);
    const ang = a0.angleTo(b0);
    const pts = [];
    for (let k = 0; k <= 90; k++) {
      const s = k / 90;
      const v = new THREE.Vector3().copy(a0).lerp(b0, s); // approximate slerp then normalise
      const q = new THREE.Quaternion().setFromUnitVectors(a0, b0);
      const qq = new THREE.Quaternion().slerp(q, s);
      v.copy(a0).applyQuaternion(qq);
      const h = Math.sin(Math.PI * s) * (0.05 + ang * 0.22);
      pts.push(v.multiplyScalar(R * (1.004 + h)));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 160, 0.016, 6, false);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uProg: { value: 0 }, uTime: { value: 0 }, uOff: { value: i * 0.137 }, uFade: { value: 1 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float uProg, uTime, uOff, uFade; varying vec2 vUv;
        void main(){ float x = vUv.x; if (x > uProg) discard;
          float head = smoothstep(uProg - 0.12, uProg, x);
          float pulse = smoothstep(0.05, 0.0, abs(x - fract(uTime*0.32 + uOff))) * step(0.999, uProg);
          vec3 c = mix(vec3(0.18,0.55,1.0)*0.9, vec3(1.0,0.95,0.85)*3.0, head*0.85 + pulse);
          float a = (0.55 + head*0.6 + pulse) * smoothstep(0.0, 0.02, x) * uFade;
          gl_FragColor = vec4(c*a, a); }`,
    });
    const tube = new THREE.Mesh(geo, mat); earth.add(tube);
    const head = glowSprite('#cfe6ff', 0.55, 0); earth.add(head);
    const cityPos = latLonToVec3(la, lo, R * 1.004);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#dff0ff').multiplyScalar(2.5), transparent: true }));
    dot.position.copy(cityPos); earth.add(dot);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#7cc4ff').multiplyScalar(2), transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.position.copy(cityPos); ring.lookAt(cityPos.clone().multiplyScalar(2)); earth.add(ring);
    return { name, side, curve, mat, head, dot, ring, cityPos, t0: 0.9 + i * 0.2, dur: 0.9 + ang * 0.5 };
  });

  // little aircraft flying the routes
  const mkPlane = () => {
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#bcd8ff', emissiveIntensity: 0.8, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.13, 4, 8), m); body.rotation.x = Math.PI / 2; g.add(body);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.045), m); wing.position.z = 0.0; g.add(wing);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.004, 0.025), m); tail.position.z = -0.075; g.add(tail);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.045, 0.03), m); fin.position.set(0, 0.022, -0.075); g.add(fin);
    g.scale.setScalar(1.3);
    earth.add(g);
    return g;
  };
  const planes = [0, 3, 6, 8, 11, 13].map((ai, k) => ({ arc: arcs[ai], g: mkPlane(), off: k * 0.23 }));

  const particles = dust(500, [60, 34, 30], '#7fb6ff', 0.06, 12); particles.position.z = -4; scene.add(particles);

  // ---------- UI
  const L = layer();
  const title = mk(L, 'title', 'Connecting Malaysia to the world');
  splitWords(title);
  const kl = mk(L, 'label', '<b>KLIA</b>', { font: '700 22px Inter', color: '#ffb27a' });
  const labels = arcs.map(a => mk(L, 'label', a.name, { font: '500 18px Inter', color: '#dbe8ff' }));
  const bar = mk(L, 'glass', '', { left: '150px', width: '1620px', top: '900px', height: '110px', borderRadius: '24px' });
  const stats = [
    ['78', 'airlines', v => Math.round(v * 78)],
    ['130+', 'international destinations', v => Math.round(v * 130) + '+'],
    ['16', 'new airlines in 2026', v => Math.round(v * 16)],
    ['45m', 'international at KLIA', v => Math.round(v * 45) + 'm'],
  ].map(([n, l, f], i) => {
    const e = mk(L, '', `<span class="n" style="font:800 46px 'Inter Display';color:#ff7a2e;letter-spacing:-0.02em">${n}</span><span style="font:400 19px Inter;color:#d3e0f7;margin-left:14px">${l}</span>`, { left: `${210 + i * 400}px`, top: '931px', whiteSpace: 'nowrap' });
    e.f = f; e.n = e.querySelector('.n');
    return e;
  });
  const foot = footnote(L, 'Illustrative routes. Airlines and destinations: Malaysia Airports, 2025–26.');
  foot.style.bottom = '22px'; foot.style.fontSize = '13px';

  const camDir = new THREE.Vector3(), tmp = new THREE.Vector3(), look = new THREE.Vector3();
  function update(lt, t) {
    particles.material.uniforms.uTime.value = t;
    // camera path: close over Malaysia -> wide Eurasia/Australia framing -> dive back to KLIA
    const pull = ease.inOutCubic(range(lt, 0.0, 4.6));
    const dive = ease.inCubic(range(lt, 6.75, 7.8));
    const lat = lerp(6, 16, pull), lon = lerp(103, 82, pull) + lt * 0.6;
    const dist = lerp(9.5, 21.5, pull);
    const dir = latLonToVec3(lerp(lat, 6, dive), lerp(lon, 101.7, dive), 1);
    camera.position.copy(dir).multiplyScalar(lerp(dist, 6.2, dive));
    look.set(0, 0, 0).lerp(kp, 0.12 * pull + dive * 0.8);
    look.y += lerp(0.0, 0.5, pull) * (1 - dive);
    camera.up.set(0, 1, 0);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    camDir.copy(camera.position).normalize();

    const kp1 = 0.5 + 0.5 * Math.sin(lt * 5);
    kGlow.material.opacity = 0.7 + 0.3 * kp1;
    kRings.forEach((m, i) => { const ph = (lt * 0.7 + i / 3) % 1; m.scale.setScalar(0.05 + ph * 0.55); m.material.opacity = (1 - ph) * 0.9; });

    arcs.forEach((a, i) => {
      const p = ease.inOutCubic(range(lt, a.t0, a.t0 + a.dur));
      a.mat.uniforms.uProg.value = p;
      a.mat.uniforms.uTime.value = lt;
      a.mat.uniforms.uFade.value = 1 - dive * 0.7;
      a.head.visible = p > 0 && p < 1;
      if (a.head.visible) { a.curve.getPointAt(p, a.head.position); a.head.material.opacity = 1; }
      const arrived = range(lt, a.t0 + a.dur - 0.05, a.t0 + a.dur + 0.6);
      a.dot.material.opacity = sstep(0, 0.2, arrived);
      a.ring.scale.setScalar(0.02 + arrived * 0.22);
      a.ring.material.opacity = arrived > 0 && arrived < 1 ? (1 - arrived) : 0;
      // label
      const facing = tmp.copy(a.cityPos).normalize().dot(camDir);
      const sp = toScreen(a.cityPos, camera);
      const lab = labels[i];
      place(lab, sp.x + (a.side === 'l' ? -14 : 14), sp.y - 2, a.side === 'l' ? 'right' : 'left');
      const o = sstep(0, 0.4, arrived) * sstep(0.05, 0.25, facing) * (1 - range(lt, 7.35, 7.6));
      lab.style.opacity = o.toFixed(3);
    });
    planes.forEach(pl => {
      const u = (((lt * 0.16 + pl.off) % 1) + 1) % 1;
      const vis = range(lt, pl.arc.t0 + pl.arc.dur, pl.arc.t0 + pl.arc.dur + 0.3) * (1 - dive);
      pl.g.visible = vis > 0.01;
      const p0 = pl.arc.curve.getPointAt(Math.min(u, 0.999)), p1 = pl.arc.curve.getPointAt(Math.min(u + 0.001, 1));
      pl.g.position.copy(p0);
      pl.g.up.copy(p0).normalize();
      pl.g.lookAt(p1);
      pl.g.scale.setScalar(1.3 * Math.sin(Math.PI * u) * vis);
    });

    const ks = toScreen(kp, camera);
    place(kl, ks.x - 34, ks.y + 34, 'center');
    setFade(kl, lt, 0.5, 7.4, { dy: 8, blur: 4 });
    revealWords(title, lt, 0.45, 7.45);
    setFade(bar, lt, 4.4, 7.45, { dy: 30, blur: 0 });
    stats.forEach((s, i) => {
      setFade(s, lt, 4.55 + i * 0.16, 7.45, { dy: 18, blur: 6 });
      s.n.textContent = s.f(ease.outCubic(range(lt, 4.55 + i * 0.16, 5.6 + i * 0.16)));
    });
    foot.update(lt, 1.0, 7.45);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.6, 0.45, 0.9] };
}
