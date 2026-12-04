// 0:29 – 0:35  Growing: glass capacity bars extend into orange; the music riser pushes the camera in.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { backdrop, glowSprite, rng, toScreen, ease, ep, range, sstep, lerp, clamp, dust, W, H } from '../lib.js';
import { layer, mk, setFade, revealWords, splitWords, place, footnote } from '../ui.js';

const ROWS = [
  { name: 'KLIA', a: 75, b: 90, note: 'optimisation works to 2030; Satellite B and Pier R to follow', scale: 90 },
  { name: 'Penang', a: 6.5, b: 12, note: 'new domestic terminal, 2028', scale: 12.4 },
  { name: 'Kota Kinabalu', a: 9, b: 12, note: 'terminal rebuilt, 2028', scale: 12.4 },
  { name: 'Kuching', a: 5, b: 12.4, note: 'design and planning', scale: 12.4 },
];
const LMAX = 9.6, X0 = -4.6, BH = 0.5;

export default async function growing(ctx) {
  const start = 29.2, end = 35.0;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.add(backdrop('#0a2452', '#01040c', '#2a6cff', new THREE.Vector3(0.3, 0.2, -1), 0.5, 4));
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 500);
  scene.add(new THREE.HemisphereLight('#9cc4ff', '#000000', 0.5));
  const key = new THREE.DirectionalLight('#ffffff', 2); key.position.set(-6, 10, 8); scene.add(key);
  const rimL = new THREE.PointLight('#ff8a3d', 12, 30, 2); rimL.position.set(7, 3, -3); scene.add(rimL);

  const mirror = new Reflector(new THREE.PlaneGeometry(80, 80), { textureWidth: W / 2, textureHeight: H / 2, color: '#7f8899' });
  mirror.rotation.x = -Math.PI / 2; mirror.position.y = -0.62; scene.add(mirror);
  const dim = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vP; void main(){ float d = length(vP.xy*vec2(0.08,0.14)); gl_FragColor = vec4(0.006,0.016,0.04, clamp(0.78 + d*0.25, 0., 1.)); }`,
  }));
  dim.rotation.x = -Math.PI / 2; dim.position.y = -0.6; scene.add(dim);
  // grid lines on the floor
  const grid = new THREE.GridHelper(80, 80, '#1b4fa8', '#0d2a5c'); grid.position.y = -0.59; grid.material.transparent = true; grid.material.opacity = 0.35; scene.add(grid);

  const blueMat = new THREE.MeshPhysicalMaterial({ color: '#1552e0', emissive: '#0d3fc4', emissiveIntensity: 0.35, roughness: 0.12, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.6 });
  const oraMat = new THREE.MeshPhysicalMaterial({ color: '#ff7a2e', emissive: '#ff5a10', emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.3, clearcoat: 1, envMapIntensity: 0.6 });
  const trackMat = new THREE.MeshPhysicalMaterial({ color: '#16264a', roughness: 0.3, metalness: 0.5, transparent: true, opacity: 0.6, envMapIntensity: 0.6 });

  const rows = ROWS.map((r, i) => {
    const y = 3.1 - i * 1.05;
    const g = new THREE.Group(); g.position.set(X0, y, 0); scene.add(g);
    const track = new THREE.Mesh(new RoundedBoxGeometry(LMAX + 0.3, BH * 0.3, BH * 0.6, 2, 0.07), trackMat);
    track.position.set((LMAX + 0.3) / 2 - 0.15, -BH * 0.35, -0.1); g.add(track);
    const blue = new THREE.Mesh(new THREE.BufferGeometry(), blueMat); g.add(blue);
    const ora = new THREE.Mesh(new THREE.BufferGeometry(), oraMat); g.add(ora);
    const tip = glowSprite('#ffb070', 2.4, 0); g.add(tip);
    return { ...r, y, g, blue, ora, tip, la: (r.a / r.scale) * LMAX, lb: (r.b / r.scale) * LMAX, lastA: -1, lastB: -1 };
  });

  // speed streaks for the riser
  const N = 900, sr = rng(17), sp = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) { const x = (sr() - 0.5) * 60, y = (sr() - 0.2) * 20, z = -sr() * 120; sp.set([x, y, z, x, y, z - 1.5 - sr() * 3], i * 6); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const streakMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uA: { value: 0 } },
    vertexShader: `uniform float uT; varying float vA; void main(){ vec3 p = position; p.z = mod(p.z + uT, 120.) - 110.; vA = smoothstep(-110., -60., p.z); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform float uA; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.6,0.8,1.)*1.5, vA*uA); }`,
  });
  const streaks = new THREE.LineSegments(sg, streakMat); streaks.frustumCulled = false; scene.add(streaks);
  const motes = dust(400, [30, 10, 20], '#8fc3ff', 0.05, 61); motes.position.y = 2; scene.add(motes);

  // ---------- UI
  const L = layer();
  const title = mk(L, 'title', 'Growing'); splitWords(title);
  rows.forEach(r => {
    r.labN = mk(L, 'label', r.name, { font: '600 26px Inter' });
    r.labV = mk(L, 'label', '', { font: "700 28px 'Inter Display'" });
    r.labNote = mk(L, 'label', r.note, { font: '400 17px Inter', color: '#9fb3d8' });
  });
  const big = mk(L, '', '<span class="orange rm">RM11bn+</span> invested in the airports you will sell', { left: '0', width: '1920px', top: '880px', textAlign: 'center', font: "700 46px 'Inter Display'", letterSpacing: '-0.015em', textShadow: '0 4px 30px rgba(0,8,30,.8)' });
  const rm = big.querySelector('.rm');
  const foot = footnote(L, 'Terminal capacity, million passengers a year; planning figures, Malaysia Airports Capital Development, Nov 2026. KLIA on its own scale.');

  const look = new THREE.Vector3(), v3 = new THREE.Vector3();
  const fmt = v => (Math.abs(v - Math.round(v)) < 0.05 ? Math.round(v).toString() : v.toFixed(1));
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    // camera: calm three-quarter view, then the riser pushes in hard toward the bars
    const push = ease.inCubic(range(lt, 3.7, 5.8));
    const k = ease.inOutSine(range(lt, 0, 5.8));
    camera.position.set(lerp(-3.0, -1.2, k) + push * 1.2, lerp(3.6, 2.9, k) - push * 0.5, lerp(17.5, 16.0, k) - push * 4.0);
    look.set(lerp(-0.4, 0.0, k), lerp(1.2, 1.3, k), 0);
    camera.lookAt(look);
    camera.rotation.z += push * 0.06;
    camera.fov = 30 + push * 10; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    streakMat.uniforms.uT.value = lt * 18 + push * 140;
    streakMat.uniforms.uA.value = push * 0.9;
    blueMat.emissiveIntensity = 0.35 + push * 0.9; oraMat.emissiveIntensity = 0.45 + push * 1.2;

    rows.forEach((r, i) => {
      const pa = ease.outCubic(range(lt, 0.45 + i * 0.22, 1.35 + i * 0.22));
      const pb = ease.inOutCubic(range(lt, 1.55 + i * 0.25, 2.75 + i * 0.25));
      const la = Math.max(0.02, r.la * pa), lb = Math.max(0.0, (r.lb - r.la) * pb);
      if (Math.abs(la - r.lastA) > 1e-4) {
        r.blue.geometry.dispose(); r.blue.geometry = new RoundedBoxGeometry(Math.max(la, BH * 0.5), BH, BH, 3, BH * 0.22); r.blue.position.x = Math.max(la, BH * 0.5) / 2; r.lastA = la;
      }
      if (Math.abs(lb - r.lastB) > 1e-4) {
        r.ora.geometry.dispose(); r.ora.geometry = lb > 0.03 ? new RoundedBoxGeometry(Math.max(lb, BH * 0.5), BH * 0.999, BH * 0.999, 3, BH * 0.22) : new THREE.BufferGeometry(); r.ora.position.x = la + Math.max(lb, BH * 0.5) / 2 + 0.03; r.lastB = lb;
      }
      r.tip.position.set(la + lb + 0.1, 0, 0.2); r.tip.material.opacity = pb > 0 && pb < 1 ? 0.9 : 0.25 * pb;
      const left = toScreen(v3.set(X0 - 0.35, r.y, 0), camera);
      place(r.labN, left.x, left.y, 'right');
      setFade(r.labN, lt, 0.3 + i * 0.2, 5.6, { dy: 10, blur: 5 });
      const right = toScreen(v3.set(X0 + la + lb + 0.45, r.y, 0), camera);
      place(r.labV, right.x, right.y, 'left');
      const cur = lerp(r.a, r.b, pb);
      r.labV.innerHTML = `${fmt(r.a)} <span class="orange">→ ${fmt(pb > 0 ? cur : r.a)}</span>`;
      setFade(r.labV, lt, 0.7 + i * 0.2, 5.6, { dy: 0, blur: 4 });
      const nb = toScreen(v3.set(X0, r.y - BH * 0.95, 0.25), camera);
      place(r.labNote, nb.x, nb.y, 'topleft');
      setFade(r.labNote, lt, 1.7 + i * 0.25, 5.6, { dy: 8, blur: 4 });
    });
    revealWords(title, lt, 0.2, 5.6);
    setFade(big, lt, 3.0, 5.6, { dy: 24, blur: 10 });
    rm.textContent = `RM${Math.round(11 * ease.outCubic(range(lt, 3.0, 4.0)))}bn+`;
    foot.update(lt, 0.8, 5.6);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.7, 0.5, 0.82] };
}
