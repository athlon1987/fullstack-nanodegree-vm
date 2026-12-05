// 0:35 – 0:42  KERBSIDE: night approach to the terminal. Light trails, palms, landmark LED formats.
import * as THREE from 'three';
import { backdrop, glowSprite, rng, ease, ep, range, sstep, lerp, noiseTexture, dust, canvasTexture, toScreen } from '../lib.js';
import { layer, mk, callout, setFade, place, formatPin, statusKey } from '../ui.js';
import { buildCanopy, controlTower } from '../klia.js';
import { adScreen, palm, streetLamp } from '../props.js';

export default async function arrive(ctx) {
  const start = 42.5, end = 49.5;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.fog = new THREE.FogExp2('#070e22', 0.0052);
  scene.add(backdrop('#030a1f', '#0b0a1c', '#ff7038', new THREE.Vector3(0, -0.02, -1), 0.6, 60));
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 900);
  scene.add(new THREE.HemisphereLight('#4f78c4', '#120c08', 0.35));
  const moon = new THREE.DirectionalLight('#9cc0ff', 0.6); moon.position.set(20, 30, 10); scene.add(moon);

  // road
  const asphalt = noiseTexture(512, [22, 24, 30], 16, 5); asphalt.repeat.set(10, 160);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(40, 700), new THREE.MeshStandardMaterial({ color: '#1a1f2a', map: asphalt, roughness: 0.5, metalness: 0.1, envMapIntensity: 0.25 }));
  road.rotation.x = -Math.PI / 2; road.position.z = -250; scene.add(road);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshLambertMaterial({ color: '#070b12' }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -300); scene.add(ground);
  const dashMat = new THREE.MeshBasicMaterial({ color: '#d8deea', transparent: true, opacity: 0.55 });
  const dashes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 3), dashMat, 4 * 110);
  { const o = new THREE.Object3D(); let k = 0; for (const x of [-12, -6, 6, 12]) for (let i = 0; i < 110; i++) { o.position.set(x, 0.01, 20 - i * 6); o.rotation.set(-Math.PI / 2, 0, 0); o.updateMatrix(); dashes.setMatrixAt(k++, o.matrix); } }
  scene.add(dashes);
  const median = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 700), new THREE.MeshStandardMaterial({ color: '#0f2a1c', roughness: 0.9 }));
  median.position.set(0, 0.25, -250); scene.add(median);

  // street lamps + light pools
  const poolTex = canvasTexture(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,190,120,0.55)'); g.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }).tex;
  for (let i = 0; i < 16; i++) for (const s of [-1, 1]) {
    const z = 10 - i * 22;
    const l = streetLamp(9, s); l.position.set(s * 17.5, 0, z); scene.add(l);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(s * 14, 0.02, z); scene.add(pool);
  }
  // palms on median and verges
  for (let i = 0; i < 18; i++) {
    const z = 4 - i * 18;
    // keep the median clear in front of the gantry so no palm blocks the sign
    if (z < -60) { const p = palm(i + 3, 7 + (i % 3)); p.position.set(0, 0.4, z); p.scale.setScalar(0.9); scene.add(p); }
    for (const s of [-1, 1]) { const q = palm(i * 7 + (s > 0 ? 1 : 2), 8 + (i % 2) * 2); q.position.set(s * (24 + (i % 3) * 2), 0, z - 9); scene.add(q); }
  }

  // light trails (long-exposure car lights)
  const N = 180, r = rng(3);
  const trailMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 } },
    vertexShader: `attribute vec4 aD; uniform float uT; varying vec3 vC; varying float vA;
      void main(){ vec3 p = position; float dir = aD.x; float len = 260.;
        float z = mod(aD.y + uT*aD.z*dir, len); p.z += (dir > 0. ? 30. - z : -230. + z);
        vC = dir > 0. ? vec3(1.0,0.12,0.06)*3.0 : vec3(1.0,0.86,0.62)*3.4;
        vA = smoothstep(30., 18., p.z) * smoothstep(-240., -180., p.z);
        vec4 ip = instanceMatrix*vec4(p,1.); vA = smoothstep(30., 18., ip.z) * smoothstep(-240., -180., ip.z);
        gl_Position = projectionMatrix*modelViewMatrix*ip; }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ gl_FragColor = vec4(vC, vA*0.9); }`,
  });
  const tg = new THREE.BoxGeometry(0.14, 0.08, 7);
  const trails = new THREE.InstancedMesh(tg, trailMat, N * 2);
  const aD = new Float32Array(N * 2 * 4);
  { const o = new THREE.Object3D(); for (let i = 0; i < N; i++) {
    const dir = i % 2 ? 1 : -1; // +1 = moving away (tail lights) on right side, -1 = towards camera on left
    const lane = [3, 9, 14][Math.floor(r() * 3)] * (dir > 0 ? 1 : -1);
    const ph = r() * 260, sp = 26 + r() * 16, y = dir > 0 ? 0.75 : 0.65;
    for (const side of [-0.75, 0.75]) {
      const k = i * 2 + (side > 0 ? 1 : 0);
      o.position.set(lane + side, y, 0); o.updateMatrix(); trails.setMatrixAt(k, o.matrix);
      aD.set([dir, ph, sp, 0], k * 4);
    }
  } }
  tg.setAttribute('aD', new THREE.InstancedBufferAttribute(aD, 4));
  trails.frustumCulled = false;
  scene.add(trails);

  // terminal frontage at the end of the road
  const term = buildCanopy({ nx: 7, nz: 2, S: 12, H0: 9, A: 4.2, z0: -190, skylight: 3.0 });
  scene.add(term);
  const facade = new THREE.Mesh(new THREE.PlaneGeometry(84, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb26b').multiplyScalar(1.3) }));
  facade.position.set(0, 5, -200); scene.add(facade);
  for (let i = -20; i <= 20; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 10, 0.3), new THREE.MeshStandardMaterial({ color: '#2a3244' })); m.position.set(i * 2.1, 5, -199.6); scene.add(m); }
  const tower = controlTower(64); tower.position.set(70, 0, -260); scene.add(tower);
  const termGlow = glowSprite('#ff9a50', 160, 0.35); termGlow.position.set(0, 10, -215); scene.add(termGlow);

  // LANDMARK FORMATS
  // 1) overhead LED gantry across the road
  const gantry = new THREE.Group(); gantry.position.set(0, 0, -56); scene.add(gantry);
  const steel = new THREE.MeshStandardMaterial({ color: '#2b3446', metalness: 0.8, roughness: 0.35 });
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.7, 9.5, 0.7), steel); leg.position.set(s * 16.5, 4.75, 0); gantry.add(leg); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(34, 0.6, 0.8), steel); beam.position.set(0, 9.6, 0); gantry.add(beam);
  const gScreen = adScreen(24, 4.6, 0, { px: 1600, bezel: 0.15, depth: 0.5, intensity: 1.5 }); gScreen.position.set(0, 12.2, 0); gantry.add(gScreen);
  // 2) roadside spectaculars (portrait monoliths)
  const mono1 = adScreen(5.4, 9.6, 3, { px: 900, bezel: 0.12, depth: 0.6, intensity: 1.5 }); mono1.position.set(-21, 6.6, -84); mono1.rotation.y = 0.35; scene.add(mono1);
  const mono2 = adScreen(5.4, 9.6, 4, { px: 900, bezel: 0.12, depth: 0.6, intensity: 1.5 }); mono2.position.set(21.5, 6.6, -118); mono2.rotation.y = -0.35; scene.add(mono2);
  for (const m of [mono1, mono2]) { const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 1.2), steel); base.position.y = -5.7; m.add(base); }
  // 3) kerbside lightboxes along the terminal front
  const kerb = [];
  for (let i = 0; i < 6; i++) { const s = adScreen(6, 3.4, [8, 2, 6, 5, 7, 1][i], { px: 640, bezel: 0.1, depth: 0.3, intensity: 1.6, glow: false }); s.position.set(-27 + i * 10.8, 3.2, -186); scene.add(s); kerb.push(s); }
  const screens = [gScreen, mono1, mono2, ...kerb];

  const motes = dust(500, [60, 14, 80], '#ffd2a0', 0.05, 33); motes.position.set(0, 6, -40); scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(1,5,16,.8), rgba(1,5,16,0) 42%)' });
  const pinG = formatPin(L, 'LED gantry'), pinS = formatPin(L, 'Roadside spectaculars'), pinK = formatPin(L, 'Kerbside lightboxes');
  const sKey = statusKey(L);
  const pv = new THREE.Vector3();
  const co = callout(L, 'Kerbside', 'The first and last view of the airport', 'Approach roads and kerbside: LED gantries, roadside spectaculars and lightboxes');

  const look = new THREE.Vector3();
  function update(lt, t) {
    trailMat.uniforms.uT.value = t;
    motes.material.uniforms.uTime.value = t;
    screens.forEach(s => s.update(t));
    tower.userData.beacon.material.opacity = 0.4 + 0.6 * Math.max(0, Math.sin(t * 4));
    // camera: fast low run up the approach road, rising as we pass beneath the gantry
    const k = range(lt, 0, 7.0);
    const z = 14 - 82 * ease.inOutSine(k) * 0.92 - lt * 1.2;
    const rise = ease.inOutCubic(range(lt, 2.2, 6.0));
    camera.position.set(-8.0 + Math.sin(lt * 0.7) * 0.6 + rise * 2.5, 1.7 + rise * 6.0, z);
    const toG = range(z, 0, -50);
    look.set(-1.0 + rise * 1.2, lerp(7.5, 9.5, toG) + rise * 0.5, z - 40);
    camera.lookAt(look);
    camera.rotation.z = 0.02 - rise * 0.03;
    camera.fov = lerp(48, 38, ease.outCubic(range(lt, 0, 2.5))); camera.updateProjectionMatrix();
    co.update(lt, 0.6, 6.75);
    camera.updateMatrixWorld();
    const pg = toScreen(pv.set(-12, 14.6, -56), camera); place(pinG, pg.x, pg.y - 12, 'bottomleft'); setFade(pinG, lt, 1.0, 4.4, { dy: 10, blur: 6 });
    const ps = toScreen(pv.set(-21, 11.6, -84), camera); place(pinS, ps.x + 10, ps.y - 12, 'bottomleft'); setFade(pinS, lt, 3.2, 5.6, { dy: 10, blur: 6 });
    const pk = toScreen(pv.set(16.2, 6.2, -186), camera); place(pinK, pk.x, pk.y - 14, 'bottomleft'); setFade(pinK, lt, 5.4, 6.9, { dy: 10, blur: 6 });
    setFade(sKey, lt, 0.6, 6.9, { dy: 0, blur: 0 });
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.85, 0.5, 0.82] };
}
