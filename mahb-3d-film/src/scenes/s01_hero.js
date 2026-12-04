// 0:00 – 0:08  104.5m journeys: chrome odometer drums over a dusk runway, rivers of light.
import * as THREE from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { backdrop, glowSprite, rng, toScreen, ease, ep, range, sstep, lerp, clamp, noiseTexture } from '../lib.js';
import { layer, mk, setFade, revealWords, splitWords, place } from '../ui.js';

export default async function hero(ctx) {
  const start = 0, end = 8.0;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.fog = new THREE.FogExp2('#2a1206', 0.0075);
  // sunset sky: molten orange at the horizon, amber, then dusk navy overhead (no pink midtones)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float h = d.y;
        vec3 hor = vec3(1.0, 0.36, 0.06), amber = vec3(0.42, 0.13, 0.02), dusk = vec3(0.025, 0.05, 0.11), top = vec3(0.006, 0.014, 0.04);
        vec3 c = mix(hor, amber, smoothstep(-0.01, 0.07, h));
        c = mix(c, dusk * 0.6, smoothstep(0.05, 0.26, h));
        c = mix(c, top, smoothstep(0.25, 0.7, h));
        float sun = max(dot(d, normalize(vec3(0., -0.004, -1.))), 0.);
        c += vec3(1.0, 0.45, 0.08) * pow(sun, 60.) * 0.8 + vec3(1., 0.72, 0.38) * pow(sun, 1500.) * 1.6;
        c += vec3(0.9, 0.3, 0.04) * pow(sun, 8.) * 0.22 * smoothstep(0.3, 0.0, h);
        c = mix(c, vec3(0.012, 0.01, 0.012), smoothstep(-0.01, -0.06, h));
        gl_FragColor = vec4(c, 1.); }`,
  }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  // sun disc sitting on the horizon behind the runway
  const sunDisc = glowSprite('#ff8a2c', 60, 0.3); sunDisc.position.set(0, -2, -380); scene.add(sunDisc);
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 900);

  // ---------- lights
  scene.add(new THREE.HemisphereLight('#7f9cc8', '#2a1206', 0.3));
  const key = new THREE.DirectionalLight('#ffe2c4', 2.0); key.position.set(-6, 8, 10); scene.add(key);
  const rim = new THREE.DirectionalLight('#ff8a33', 3.2); rim.position.set(4, 3, -12); scene.add(rim);
  const rim2 = new THREE.DirectionalLight('#5f8fd8', 0.8); rim2.position.set(-8, 12, -4); scene.add(rim2);

  // ---------- runway
  const asphalt = noiseTexture(512, [16, 19, 26], 18, 11);
  asphalt.repeat.set(6, 200);
  const floorMat = new THREE.MeshLambertMaterial({ color: '#2a2220', map: asphalt, transparent: true, opacity: 0.92 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 900), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.z = -300; floor.renderOrder = 1;
  scene.add(floor);
  const paint = new THREE.MeshBasicMaterial({ color: '#f0d6bc', transparent: true, opacity: 0.55, fog: true });
  const paintG = new THREE.Group(); paintG.renderOrder = 2; scene.add(paintG);
  // centreline dashes, edge lines, piano keys
  for (let z = 20; z > -420; z -= 9) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 4.5), paint); d.rotation.x = -Math.PI / 2; d.position.set(0, 0.01, z); paintG.add(d); }
  for (const x of [-7.4, 7.4]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 460), paint); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.01, -200); paintG.add(l); }
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 7), paint); k.rotation.x = -Math.PI / 2; k.position.set(s * (1.2 + i * 0.5), 0.01, 26); paintG.add(k); }

  // runway lights (instanced emissive spheres + additive glow sprites)
  const lightGeo = new THREE.SphereGeometry(0.07, 8, 6);
  const mkLights = (positions, color) => {
    const m = new THREE.InstancedMesh(lightGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.5), fog: false }), positions.length);
    const o = new THREE.Object3D();
    positions.forEach((p, i) => { o.position.copy(p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    scene.add(m);
    // glow halos
    const g = new THREE.BufferGeometry().setFromPoints(positions);
    const pm = new THREE.PointsMaterial({ color, size: 0.55, opacity: 0.7, map: glowSpriteTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false });
    const pts = new THREE.Points(g, pm); pts.renderOrder = 3; scene.add(pts);
    // fake wet-runway reflections
    const gr = new THREE.BufferGeometry().setFromPoints(positions.map(p => new THREE.Vector3(p.x, -p.y - 0.05, p.z)));
    const pr = new THREE.Points(gr, new THREE.PointsMaterial({ color, size: 0.5, map: glowSpriteTex(), transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    pr.renderOrder = 0; scene.add(pr);
    return { m, pts };
  };
  const edge = [], centre = [], approach = [];
  for (let z = 30; z > -460; z -= 4) for (const x of [-8, 8]) edge.push(new THREE.Vector3(x, 0.12, z));
  for (let z = 24; z > -460; z -= 2) centre.push(new THREE.Vector3(0, 0.05, z));
  mkLights(edge, '#ffe2b0');
  mkLights(centre, '#cfe6ff');
  // taxiway (blue) and distant terminal clusters
  const blue = [], far = [];
  const r = rng(21);
  for (let z = 10; z > -300; z -= 5) for (const x of [-26, 26]) blue.push(new THREE.Vector3(x + (r() - 0.5) * 0.4, 0.1, z));
  mkLights(blue, '#3a8bff');
  for (let i = 0; i < 260; i++) far.push(new THREE.Vector3((r() - 0.5) * 420, 0.3 + r() * 6, -330 - r() * 160));
  mkLights(far, '#ffb070');
  // sequenced "rabbit" approach strobes marching to the horizon
  const rabbitPos = [];
  for (let i = 0; i < 18; i++) rabbitPos.push(new THREE.Vector3(0, 0.3, -470 - i * 8));
  const rabbit = new THREE.Points(new THREE.BufferGeometry().setFromPoints(rabbitPos), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, map: { value: glowSpriteTex() } },
    vertexShader: `uniform float uTime; varying float vA; void main(){ float idx = float(gl_VertexID); vA = pow(max(0., 1. - mod(idx - uTime*30., 18.)/3.), 2.); vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; gl_PointSize = 2400./-mv.z; }`,
    fragmentShader: `uniform sampler2D map; varying float vA; void main(){ gl_FragColor = vec4(vec3(1.,1.,1.)*1.6, texture2D(map, gl_PointCoord).a*vA); }`,
  }));
  scene.add(rabbit);

  // ---------- river of journeys: particles streaming down the runway
  const N = 5000, pr = rng(5);
  const pa = new Float32Array(N * 3), pb = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const lane = (pr() - 0.5) * 2;
    pa[i * 3] = lane * 14 * (0.3 + pr() * 0.7);
    pa[i * 3 + 1] = 0.4 + Math.pow(pr(), 2) * 7;
    pa[i * 3 + 2] = pr() * 160;
    pb[i * 4] = 6 + pr() * 18; pb[i * 4 + 1] = pr(); pb[i * 4 + 2] = pr(); pb[i * 4 + 3] = pr();
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(pa, 3));
  rg.setAttribute('aB', new THREE.BufferAttribute(pb, 4));
  const riverMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uAmt: { value: 0 } },
    vertexShader: `attribute vec4 aB; uniform float uTime; uniform float uAmt; varying vec3 vC; varying float vA;
      void main(){ vec3 p = position; float z = 30. - mod(p.z + uTime*aB.x, 160.);
        p.z = z; p.x *= 1. + (-z)*0.01; p.y += sin(z*0.08 + aB.y*6.28)*0.6;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = (aB.w*0.6+0.4) * 110. / -mv.z;
        vC = mix(vec3(0.35,0.75,1.0), vec3(1.0,0.5,0.15), step(0.78, aB.z));
        vA = uAmt * smoothstep(30.,20.,z) * smoothstep(-130.,-60.,z); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord-0.5); float a = smoothstep(0.5,0.,d); gl_FragColor = vec4(vC*1.4, a*a*vA*0.8); }`,
  });
  const river = new THREE.Points(rg, riverMat); river.frustumCulled = false; scene.add(river);

  // ---------- odometer number
  const SIZE = 1.9, DEPTH = 0.42;
  const digitGeo = {};
  const mkGeo = (ch, font = ctx.fonts.xbold, size = SIZE) => {
    const g = new TextGeometry(ch, { font, size, depth: DEPTH, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.035, bevelSegments: 4 });
    g.computeBoundingBox();
    const bb = g.boundingBox;
    g.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -DEPTH / 2);
    return g;
  };
  for (const c of '0123456789.m') digitGeo[c] = mkGeo(c);
  // each drum rolls behind a window: digits slide in and out of it instead of popping
  const winMain = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)];
  const winMirror = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)];
  let curWin = winMain;
  const faceMat = () => new THREE.MeshPhysicalMaterial({ color: '#f4f0ec', emissive: '#ffe6cf', emissiveIntensity: 0.08, metalness: 0.35, roughness: 0.28, clearcoat: 1, transparent: true, clippingPlanes: curWin });
  const sideMat = () => new THREE.MeshPhysicalMaterial({ color: '#c9b6a6', metalness: 1, roughness: 0.2, clearcoat: 1, envMapIntensity: 1.2, transparent: true, clippingPlanes: curWin });

  const numGroup = new THREE.Group();
  scene.add(numGroup);
  const mirror = new THREE.Group(); mirror.scale.y = -1; mirror.renderOrder = 0; scene.add(mirror);
  const R = 3.9;
  const COLW = { d: SIZE * 0.66, '.': SIZE * 0.32, m: SIZE * 1.02 };
  function mkDrum(target) {
    const g = new THREE.Group();
    const items = [];
    for (let d = 0; d < 10; d++) {
      const fm = faceMat(), sm = sideMat();
      const mesh = new THREE.Mesh(digitGeo[String(d)], [fm, sm]);
      const a = (d * Math.PI * 2) / 10;
      mesh.position.set(0, R * Math.sin(a), R * Math.cos(a));
      mesh.rotation.x = -a;
      g.add(mesh);
      items.push({ mesh, fm, sm, a });
    }
    g.position.z = -R;
    target.add(g);
    return { g, items };
  }
  function mkStatic(ch, target) {
    const fm = faceMat(), sm = sideMat();
    const m = new THREE.Mesh(digitGeo[ch], [fm, sm]);
    target.add(m);
    return { g: m, items: [{ mesh: m, fm, sm, a: 0 }], static: true };
  }
  const cols = [], mcols = [];
  for (const [kind, target, arr] of [[0, numGroup, cols], [1, mirror, mcols]]) {
    curWin = kind ? winMirror : winMain;
    arr.push({ type: 'd', place: 100, ...mkDrum(target) });
    arr.push({ type: 'd', place: 10, ...mkDrum(target) });
    arr.push({ type: 'd', place: 1, ...mkDrum(target) });
    arr.push({ type: '.', ...mkStatic('.', target) });
    arr.push({ type: 'd', place: 0.1, ...mkDrum(target) });
    arr.push({ type: 'm', ...mkStatic('m', target) });
  }
  // fix static '.' baseline (it was centred) – drop it to baseline
  for (const arr of [cols, mcols]) arr[3].g.position.y = -SIZE * 0.36;

  // 135m in glowing orange
  const g135 = new THREE.Group(); scene.add(g135);
  const m135 = new THREE.Mesh(mkGeo('135m', ctx.fonts.xbold, SIZE),
    [new THREE.MeshPhysicalMaterial({ color: '#ff7a2e', emissive: '#ff6a1f', emissiveIntensity: 0.55, roughness: 0.3, clearcoat: 1, transparent: true }),
     new THREE.MeshPhysicalMaterial({ color: '#ff9a55', metalness: 1, roughness: 0.2, envMapIntensity: 1.4, transparent: true })]);
  g135.add(m135);
  const halo135 = glowSprite('#ff6a1f', 7, 0.0); halo135.position.z = -1; g135.add(halo135);

  const heroHalo = glowSprite('#5aa8ff', 16, 0.0); heroHalo.position.set(0, 3, -3); scene.add(heroHalo);

  // value curve (matches the original count: 1.0m → 104.5m in ~3s)
  const countEase = lt => { const x = range(lt, 0.3, 3.4); return (1 - Math.pow(1 - x, 3)) * sstep(0, 0.1, x); };
  const value = lt => 1 + 103.5 * countEase(lt);

  let prog = 0;
  function layoutNumber(arr, lt, v, facing) {
    // which columns are visible
    const showH = sstep(99.0, 101, v), showT = sstep(9.0, 11, v);
    const widths = [COLW.d * showH, COLW.d * showT, COLW.d, COLW['.'], COLW.d, COLW.m];
    const total = widths.reduce((a, b) => a + b, 0);
    let x = -total / 2;
    arr.forEach((c, i) => {
      const w = widths[i];
      c.g.position.x = x + w / 2 + (c.type === 'm' ? SIZE * 0.08 : 0);
      x += w;
      const vis = i === 0 ? showH : i === 1 ? showT : 1;
      c.g.scale.setScalar(Math.max(0.0001, ease.outBack(vis)));
      if (c.static) { c.items[0].fm.opacity = c.items[0].sm.opacity = vis * facing; return; }
      // odometer rotation
      const xv = v / c.place;
      let rot;
      if (c.place <= 1) { const travel = c.place === 1 ? 33 : 25; rot = (c.place === 1 ? 1 : 0) + travel * prog; } else { const fl = Math.floor(xv + 1e-6); rot = fl + sstep(0.55, 1.0, xv - fl); }
      const th = rot * (Math.PI * 2) / 10;
      c.g.rotation.x = th;
      c.items.forEach(it => {
        const f = Math.cos(it.a - th);
        const o = sstep(0.2, 0.5, f) * vis * facing;
        it.fm.opacity = o; it.sm.opacity = o;
        it.mesh.visible = o > 0.004;
      });
    });
    return total;
  }

  // ---------- UI
  const L = layer();
  const lab1 = mk(L, 'label dim', 'journeys through<br>Malaysia Airports in 2025', { font: '600 50px Inter', textAlign: 'center', lineHeight: '1.25', padding: '10px 30px', borderRadius: '14px', background: 'rgba(5,12,30,.62)', color: '#ffffff', textShadow: 'none', boxShadow: '0 8px 30px rgba(0,6,20,.45)' });
  const lab2 = mk(L, 'label dim', 'planned by 2030', { font: '600 50px Inter', padding: '10px 30px', borderRadius: '14px', background: 'rgba(5,12,30,.62)', color: '#ffffff', textShadow: 'none', boxShadow: '0 8px 30px rgba(0,6,20,.45)' });
  const line = mk(L, '', 'Every one of them is an audience.', { font: '700 84px "Inter Display"', left: '0', width: '1920px', textAlign: 'center', top: '850px', letterSpacing: '-0.022em', textShadow: '0 4px 30px rgba(0,8,30,.8)' });
  splitWords(line);

  const tmp = new THREE.Vector3();
  function update(lt, t) {
    riverMat.uniforms.uTime.value = lt;
    riverMat.uniforms.uAmt.value = sstep(0.2, 1.6, lt);
    rabbit.material.uniforms.uTime.value = lt;

    // camera: low over runway, dolly in, then tilt to the sky for the hand-off
    const k = ease.inOutSine(range(lt, 0, 7.0));
    const up = ease.inOutCubic(range(lt, 5.9, 8.0));
    camera.position.set(Math.sin(lt * 0.35) * 0.5 - 0.3 + k * 0.75, lerp(1.0, 2.2, k) + up * 3.0, lerp(19.5, 14.2, k) - up * 2);
    tmp.set(0, lerp(2.7, 2.9, k) + up * 14, lerp(0, -2, k) - up * 8);
    camera.lookAt(tmp);
    camera.rotation.z += Math.sin(lt * 0.4) * 0.012 - k * 0.01;
    camera.fov = lerp(34, 31, k); camera.updateProjectionMatrix();

    const v = value(lt); prog = countEase(lt);
    const appear = ep(lt, 0.0, 0.9);
    const facing = appear;
    // after 3.4s slide hero left to make room for 135m
    const split = ease.inOutCubic(range(lt, 3.3, 4.1));
    const total = layoutNumber(cols, lt, v, facing);
    layoutNumber(mcols, lt, v, facing * 0.16);
    const s = lerp(1, 0.78, split);
    numGroup.position.set(lerp(0, -3.15, split), 2.95 + (1 - appear) * -0.6, 0);
    numGroup.scale.setScalar(s * (0.92 + 0.08 * appear));
    numGroup.rotation.y = lerp(0.18, 0, ease.outCubic(range(lt, 0, 3.2))) + split * 0.06;
    mirror.position.set(numGroup.position.x, -numGroup.position.y, 0);
    mirror.scale.set(numGroup.scale.x, -numGroup.scale.y, numGroup.scale.z);
    mirror.rotation.y = numGroup.rotation.y;
    const hw = SIZE * 0.555 * numGroup.scale.y;
    winMain[0].constant = numGroup.position.y + hw; winMain[1].constant = -(numGroup.position.y - hw);
    winMirror[0].constant = mirror.position.y + hw; winMirror[1].constant = -(mirror.position.y - hw);
    heroHalo.material.opacity = 0.1 * appear;

    const a135 = ep(lt, 3.55, 4.5, ease.outBack);
    g135.position.set(3.35, 2.95 - (1 - ep(lt, 3.55, 4.4)) * 1.5, 0);
    g135.scale.setScalar(Math.max(0.001, s * (0.92 + 0.08 * appear) * a135));
    g135.rotation.y = -0.06 + (1 - ep(lt, 3.55, 4.6)) * -1.2;
    m135.material.forEach(m => (m.opacity = clamp(a135)));
    halo135.material.opacity = 0.16 * clamp(a135);
    g135.visible = lt > 3.5;

    // labels follow the 3D number
    camera.updateMatrixWorld();
    const p1 = toScreen(tmp.set(numGroup.position.x, numGroup.position.y - SIZE * 0.72 * s, 0), camera);
    place(lab1, p1.x, p1.y + 14, 'top');
    setFade(lab1, lt, 1.0, 6.1, { dy: 12, blur: 6 });
    const p2 = toScreen(tmp.set(g135.position.x, g135.position.y - SIZE * 0.72 * s, 0), camera);
    place(lab2, p2.x, p2.y + 14, 'top');
    setFade(lab2, lt, 4.2, 6.1, { dy: 12, blur: 6 });
    revealWords(line, lt, 4.75, 7.1);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.42, 0.4, 1.05] };
}

let _gst;
function glowSpriteTex() {
  if (_gst) return _gst;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,255,255,0.6)'); g.addColorStop(0.5, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  _gst = new THREE.CanvasTexture(c);
  return _gst;
}
