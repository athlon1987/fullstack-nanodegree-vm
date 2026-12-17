// AEROBRIDGE: the last step of the journey. Outside, a branded bridge docked to the aircraft at the gate;
// inside, the business traveller walks the glass bridge past digital panels towards the bright aircraft door.
// Then the aircraft takes off at dusk and the camera cranes up to look straight down on the runway, which
// dissolves into the Beyond KLIA map (that scene opens close on KLIA).
import * as THREE from 'three';
import { backdrop, glowSprite, rng, ease, range, sstep, lerp, dust, songketTexture, toScreen } from '../lib.js';
import { layer, mk, callout, setFade, place, formatPin, statusKey } from '../ui.js';
import { adScreen } from '../props.js';
import { makeAd, screenMaterial } from '../ads.js';
import { airliner } from '../klia.js';
import { person, crowdMember } from '../people.js';

const SPLIT = 1.875;   // cut from the apron to inside the bridge (one bar)
const SPLIT2 = 4.6875; // cut to the runway: the aircraft takes off (two and a half bars)

export default async function aerobridge(ctx) {
  const start = 65.1, end = 73.2;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  const sky = backdrop('#0a1c3d', '#010309', '#ff7a3a', new THREE.Vector3(0, -0.03, -1), 0.45, 30); scene.add(sky);
  scene.fog = new THREE.FogExp2('#071226', 0.008);
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 800);
  scene.add(new THREE.HemisphereLight('#8fb6ff', '#0a0a12', 0.55));
  const key = new THREE.DirectionalLight('#ffffff', 1.1); key.position.set(10, 12, 6); scene.add(key);

  const GROUND = -3.2;              // apron level; the bridge floor is at y = 0
  const BL = 64;                    // bridge length, from the terminal (z = 6) to the aircraft door (z = -58)
  const ZD = 6 - BL;

  // ---------- the bridge
  const B = new THREE.Group(); scene.add(B);
  const carpet = songketTexture(512, 'rgba(255,190,120,0.55)', '#5a1420');
  carpet.tex.wrapS = carpet.tex.wrapT = THREE.RepeatWrapping; carpet.tex.repeat.set(2, 18);
  const floorB = new THREE.Mesh(new THREE.PlaneGeometry(4.4, BL), new THREE.MeshStandardMaterial({ color: '#ffffff', map: carpet.tex, roughness: 0.85 }));
  floorB.rotation.x = -Math.PI / 2; floorB.position.z = 6 - BL / 2; B.add(floorB);
  const slat = new THREE.MeshStandardMaterial({ color: '#3d4658', metalness: 0.6, roughness: 0.4 });
  const shell = new THREE.MeshStandardMaterial({ color: '#c9ced8', metalness: 0.55, roughness: 0.38, envMapIntensity: 0.7 });
  for (let i = 0; i < 80; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.05, 0.18), slat); s.position.set(0, 3.2, 6 - i * 0.8); B.add(s); }
  for (let i = 0; i < 13; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9c8').multiplyScalar(3) })); d.rotation.x = Math.PI / 2; d.position.set(0, 3.17, 4 - i * 5); B.add(d); }
  // roof and underbody seen from the apron
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.45, BL), shell); roof.position.set(0, 3.45, 6 - BL / 2); B.add(roof);
  const under = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.5, BL), shell); under.position.set(0, -0.26, 6 - BL / 2); B.add(under);
  const glassB = new THREE.MeshPhysicalMaterial({ color: '#8fbaff', transparent: true, opacity: 0.12, roughness: 0.05, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide });
  // exterior wrap: a branded skirt along the outside of the bridge, below the glazing
  const wrapAd = makeAd(4, 2048, 64);
  const wrapMat = screenMaterial(wrapAd.tex, 0.85);
  for (const s of [-1, 1]) {
    const gw = new THREE.Mesh(new THREE.PlaneGeometry(BL, 2.3), glassB); gw.rotation.y = -s * Math.PI / 2; gw.position.set(s * 2.2, 2.05, 6 - BL / 2); B.add(gw);
    const skirtIn = new THREE.Mesh(new THREE.PlaneGeometry(BL, 0.9), slat); skirtIn.rotation.y = -s * Math.PI / 2; skirtIn.position.set(s * 2.2, 0.45, 6 - BL / 2); B.add(skirtIn);
    const wrap = new THREE.Mesh(new THREE.PlaneGeometry(BL, 0.95), wrapMat); wrap.rotation.y = s * Math.PI / 2; wrap.position.set(s * 2.46, 0.45, 6 - BL / 2); if (s < 0) wrap.scale.x = -1; B.add(wrap);
    for (let i = 0; i < 33; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 0.08), slat); m.position.set(s * 2.2, 2.05, 6 - i * 2); B.add(m); }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, BL), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb070').multiplyScalar(2) })); rail.position.set(s * 2.12, 0.05, 6 - BL / 2); B.add(rail);
  }
  // drive column and wheels under the outer end
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, -GROUND, 0.9), slat); col.position.set(0, GROUND / 2 - 0.5, ZD + 9); B.add(col);
  const bogie = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 1.2), slat); bogie.position.set(0, GROUND + 0.45, ZD + 9); B.add(bogie);
  // in-bridge digital panels
  const bridgeScreens = [];
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1;
    const sc = adScreen(1.5, 2.5, [2, 6, 3, 5, 0, 7, 8, 1][i], { px: 512, bezel: 0.05, depth: 0.1, intensity: 1.7, back: false, glow: true });
    sc.position.set(s * 2.08, 1.55, -2 - i * 6.5); sc.rotation.y = -s * Math.PI / 2; B.add(sc); bridgeScreens.push(sc);
  }
  // the aircraft door at the end: bright opening
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe8cc').multiplyScalar(4) }));
  door.position.set(0, 1.1, ZD + 0.2); B.add(door);
  const doorGlow = glowSprite('#ffd7a8', 10, 0.6); doorGlow.position.copy(door.position); B.add(doorGlow);
  // terminal facade behind
  const facade = new THREE.Mesh(new THREE.BoxGeometry(160, 16, 2), new THREE.MeshStandardMaterial({ color: '#1a2131', roughness: 0.4, metalness: 0.5 })); facade.position.set(0, 4, 8); scene.add(facade);
  const fl = []; const r = rng(5);
  for (let i = 0; i < 120; i++) fl.push(new THREE.Vector3(-80 + r() * 160, 1 + r() * 9, 6.9));
  scene.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(fl), new THREE.PointsMaterial({ color: '#ffd9a6', size: 0.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));

  // ---------- aircraft: the one we are boarding, and others at neighbouring gates
  const tame = a => a.traverse(o => { if (o.isMesh && o.material && 'envMapIntensity' in o.material) { o.material = o.material.clone(); o.material.envMapIntensity *= 0.35; if (o.material.color) o.material.color.multiplyScalar(0.62); if ('clearcoat' in o.material) { o.material.clearcoat = 0.15; o.material.clearcoatRoughness = 0.5; } o.material.roughness = Math.max(o.material.roughness, 0.5); } });
  const planes = [];
  const ours = airliner({ tail: '#14306b', accent: '#ff7a2e', cabin: 0.5 });
  ours.position.set(-13.2, GROUND + 0.1, ZD - 2.05); tame(ours); scene.add(ours); planes.push(ours);
  for (const [x, z, ac] of [[-40, -20, '#2fb4ff'], [38, -30, '#ffb03a'], [-70, -40, '#ff7a2e']]) {
    const a = airliner({ tail: '#14306b', accent: ac, cabin: 0.4 });
    a.position.set(x, GROUND + 0.1, z); a.rotation.y = x < 0 ? 0 : Math.PI; tame(a); scene.add(a); planes.push(a);
  }
  const ap = [];
  for (let i = 0; i < 300; i++) ap.push(new THREE.Vector3((r() < 0.5 ? -1 : 1) * (8 + r() * 140), GROUND + 0.2 + r() * 3, 0 - r() * 220));
  scene.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(ap), new THREE.PointsMaterial({ color: '#ffc68a', size: 0.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ color: '#0a0e16', roughness: 0.6, metalness: 0.2 })); ground.rotation.x = -Math.PI / 2; ground.position.y = GROUND; scene.add(ground);
  // apron guide lines
  const lineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc23a').multiplyScalar(0.7) });
  for (const x of [-13, 12]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 160), lineMat); l.rotation.x = -Math.PI / 2; l.position.set(x, GROUND + 0.01, -60); scene.add(l); }

  // ---------- the runway, behind the gates: the same aircraft takes off at dusk
  const RZ = -420;                  // runway centreline (runs along x; take-off towards +x)
  const RW = new THREE.Group(); RW.position.set(0, GROUND, RZ); scene.add(RW);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(1600, 46), new THREE.MeshStandardMaterial({ color: '#1a1e27', roughness: 0.75, metalness: 0.1 }));
  strip.rotation.x = -Math.PI / 2; strip.position.set(300, 0.02, 0); RW.add(strip);
  const markMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#d9dee8').multiplyScalar(0.55) });
  const dashes = new THREE.InstancedMesh(new THREE.PlaneGeometry(30, 0.9), markMat, 30); const od = new THREE.Object3D();
  for (let i = 0; i < 30; i++) { od.position.set(-480 + i * 55, 0.04, 0); od.rotation.x = -Math.PI / 2; od.updateMatrix(); dashes.setMatrixAt(i, od.matrix); }
  RW.add(dashes);
  for (const zz of [-21.5, 21.5]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(1600, 0.7), markMat); e.rotation.x = -Math.PI / 2; e.position.set(300, 0.04, zz); RW.add(e); }
  for (let i = 0; i < 8; i++) for (const zz of [-1, 1]) { const piano = new THREE.Mesh(new THREE.PlaneGeometry(40, 1.6), markMat); piano.rotation.x = -Math.PI / 2; piano.position.set(-475, 0.04, zz * (3 + i * 2.4)); RW.add(piano); }
  const lightPts = (pts, color, size, opacity = 1) => { const m = new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts), new THREE.PointsMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); RW.add(m); return m; };
  const edge = [], centre = [], taxi = [], field = [], ends = [];
  for (let x = -500; x <= 1100; x += 24) { edge.push(new THREE.Vector3(x, 0.4, -24), new THREE.Vector3(x, 0.4, 24)); }
  for (let x = -490; x <= 1100; x += 15) centre.push(new THREE.Vector3(x, 0.2, 0));
  for (let x = -500; x <= 1100; x += 30) taxi.push(new THREE.Vector3(x, 0.3, 95));
  for (let z = -22; z <= 22; z += 3) ends.push(new THREE.Vector3(-500, 0.4, z));
  const rf = rng(17);
  for (let i = 0; i < 1400; i++) field.push(new THREE.Vector3(-700 + rf() * 1900, 0.3 + rf() * 2, (rf() < 0.5 ? -1 : 1) * (60 + rf() * 380)));
  for (let r0 = 0; r0 < 6; r0++) for (let x = -600; x <= 1100; x += 9) if (rf() < 0.75) field.push(new THREE.Vector3(x, 0.5, (r0 < 3 ? -1 : 1) * (130 + (r0 % 3) * 70)));
  lightPts(edge, '#fff1d6', 1.8); lightPts(centre, '#dfefff', 0.9, 0.8); lightPts(taxi, '#3d7bff', 1.2); lightPts(ends, '#3dff8a', 1.6); lightPts(field, '#ffb468', 2.0, 0.8);
  const tk = airliner({ tail: '#14306b', accent: '#ff7a2e', cabin: 0.55 }); tame(tk); tk.traverse(o => { if (o.isMesh && o.material && o.material.color && 'envMapIntensity' in o.material) { o.material.color.multiplyScalar(0.72); o.material.envMapIntensity *= 0.6; } }); RW.add(tk); planes.push(tk);
  const land = glowSprite('#fff2dc', 6, 0.55); land.position.set(20.5, 1.4, 0); tk.add(land);
  const strobes = [-1, 1].map(s => { const g = glowSprite('#ffffff', 5, 0); g.position.set(-9.0, 2.75, s * 18.1); tk.add(g); return g; });
  const tkPos = u => {
    const x = -95 + 62 * u + 2 * u * u;
    const a = u < 1 ? 0 : u < 2.2 ? 6 * (u - 1) ** 2 : 8.64 + 14.4 * (u - 2.2);
    return { x, a, pitch: 0.16 * sstep(0.65, 1.3, u) };
  };
  const m4 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), tgt = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(1, 0, 0);

  // ---------- people inside
  const hero = person({ bag: '#2b3038' });
  hero.rotation.y = Math.PI; B.add(hero);
  const walkers = [[19, -0.5, -5.5, 1.25], [44, 0.6, -9.5, 1.15], [61, -0.4, -16, 1.2], [77, 0.5, -21, 1.1]]
    .map(([seed, x, z, v]) => { const p = crowdMember(seed); p.rotation.y = Math.PI; B.add(p); return { p, x, z, v, seed }; });

  const motes = dust(400, [20, 8, 60], '#bcd8ff', 0.04, 81); scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(1,5,16,.8), rgba(1,5,16,0) 42%)' });
  const co = callout(L, 'Aerobridge', 'The final steps before take-off', 'Branded bridges · digital panels at every gate');
  const pinW = formatPin(L, 'Aerobridge wrap'), pinP = formatPin(L, 'Aerobridge digital panels');
  const sKey = statusKey(L);

  const look = new THREE.Vector3(), pv = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    wrapAd.update(t); wrapMat.uniforms.uTime.value = t;
    bridgeScreens.forEach(s => s.update(t));
    planes.forEach((p, i) => p.userData.beacons && p.userData.beacons.forEach((b, j) => (b.material.opacity = Math.pow(Math.max(0, Math.sin(t * 5.5 + i * 1.7 + j * 2.1)), 6))));
    // people keep walking through both shots
    const hz = 1.0 - lt * 1.3;
    hero.position.set(0.35, 0, hz); hero.pose(lt * 1.3 / 1.5 * Math.PI * 2, { amt: 1, look: 0.35 * sstep(2.9, 3.5, lt) * (1 - sstep(4.1, 4.6, lt)), lookUp: 0.05, t: lt });
    walkers.forEach(w => { const d = w.v * lt; w.p.position.set(w.x, 0, w.z - d); w.p.pose(d / 1.5 * Math.PI * 2 + w.seed, { amt: 1, t: lt }); });
    camera.updateMatrixWorld();
    tk.visible = lt >= SPLIT2;
    if (lt < SPLIT) {
      // on the apron beside the bridge, drifting towards the docked aircraft
      const k = ease.inOutSine(range(lt, 0, SPLIT));
      camera.position.set(lerp(23, 20, k), GROUND + lerp(2.4, 3.2, k), lerp(-38, -44, k));
      look.set(lerp(-3, -5, k), 0.9, lerp(-52, -56, k));
      camera.lookAt(look);
      camera.fov = 44; camera.updateProjectionMatrix();
      scene.fog.density = 0.008;
    } else if (lt < SPLIT2) {
      // inside, just behind the traveller's shoulder
      const lb = lt - SPLIT;
      camera.position.set(-0.45 + Math.sin(lb * 1.3) * 0.05, 1.72 + Math.sin(lb * 5.4) * 0.012, hz + 2.6);
      look.set(0.1, 1.45, hz - 20);
      camera.lookAt(look);
      camera.fov = 50; camera.updateProjectionMatrix();
      scene.fog.density = 0.006;
    } else {
      // the runway at dusk: the aircraft rolls past and lifts off; the camera cranes up until it looks straight down
      const u = lt - SPLIT2;
      const P = tkPos(u);
      tk.position.set(P.x, P.a, 0); tk.rotation.z = P.pitch;
      strobes.forEach(g => (g.material.opacity = Math.pow(Math.max(0, Math.sin(u * 7.5)), 30)));
      const k = ease.inOutCubic(range(u, 1.15, 3.35));
      const camX = lerp(-12, P.x - 14, ease.inOutSine(range(u, 0.9, 3.35)));
      camera.position.set(camX, GROUND + lerp(2.0, 285, k) + Math.sin(u * 9) * 0.03 * (1 - k), RZ + lerp(42, 8, ease.inOutSine(range(u, 1.0, 3.2))));
      tgt.set(P.x + 6, GROUND + P.a + 3.8, RZ);
      m4.lookAt(camera.position, tgt, UP); q1.setFromRotationMatrix(m4);
      tgt.copy(camera.position); tgt.y -= 10;
      m4.lookAt(camera.position, tgt, FWD); q2.setFromRotationMatrix(m4);
      camera.quaternion.slerpQuaternions(q1, q2, ease.inOutSine(range(u, 1.3, 3.25)));
      camera.fov = lerp(38, 44, k); camera.updateProjectionMatrix();
      scene.fog.density = lerp(0.0028, 0.0012, k);
    }
    sky.position.copy(camera.position);
    camera.updateMatrixWorld();
    const pw = toScreen(pv.set(2.46, -0.1, -55.5), camera); place(pinW, pw.x - 14, pw.y + 12, 'topleft');
    setFade(pinW, lt, 0.45, SPLIT - 0.05, { dy: 10, blur: 6 });
    const pp = toScreen(pv.set(2.0, 2.85, -14.9), camera); place(pinP, pp.x - 20, pp.y - 10, 'right');
    setFade(pinP, lt, SPLIT + 0.45, SPLIT2 - 0.3, { dy: 10, blur: 6 });
    setFade(sKey, lt, 0.4, SPLIT2 - 0.3, { dy: 0, blur: 0 });
    co.update(lt, 0.35, SPLIT2 - 0.3);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.7, 0.5, 1.3] };
}
