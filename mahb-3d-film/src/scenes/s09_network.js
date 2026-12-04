// 0:57 – 1:08  ONE NETWORK → FEWER, BETTER
// A curved wall of 260 screens lights up programmatically, then clears away to three premium screens and wayfinding.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { backdrop, glowSprite, rng, ease, ep, range, sstep, lerp, clamp, fract, dust, canvasTexture } from '../lib.js';
import { layer, mk, setFade, revealWords, splitWords, callout, footnote } from '../ui.js';
import { adAtlas } from '../ads.js';
import { adScreen, mirrorFloor } from '../props.js';

const COLS = 26, ROWS = 10, TW = 0.95, TH = 0.56, GX = 1.06, GY = 0.67, RAD = 24, Y0 = 3.6;

export default async function network(ctx) {
  const start = 57.0, end = 68.8;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.add(backdrop('#051534', '#01040b', '#1f5fd6', new THREE.Vector3(0, 0.2, -1), 0.14, 3));
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 500);
  scene.add(new THREE.HemisphereLight('#9cc4ff', '#000000', 0.45));
  const key = new THREE.DirectionalLight('#ffffff', 1.2); key.position.set(-6, 10, 10); scene.add(key);
  scene.add(mirrorFloor(-0.3, 140, '#8a93a6', 0.74));

  // ---------- screen wall (instanced, custom shader)
  const atlas = adAtlas(4, 3, 320, 190);
  const N = COLS * ROWS;
  const geo = new RoundedBoxGeometry(TW, TH, 0.07, 2, 0.035);
  const aCell = new Float32Array(N * 2), aState = new Float32Array(N * 3);
  const r = rng(77);
  const tiles = [];
  for (let c = 0; c < COLS; c++) for (let rr = 0; rr < ROWS; rr++) {
    const i = tiles.length;
    const th = (c - (COLS - 1) / 2) * GX / RAD;
    const ad = Math.floor(r() * 12);
    aCell[i * 2] = ad % 4; aCell[i * 2 + 1] = Math.floor(ad / 4);
    tiles.push({ c, rr, th, h: r(), h2: r(), dir: new THREE.Vector3(r() - 0.5, r() - 0.3, r() * 0.6 + 0.4).normalize(), spin: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(6) });
  }
  geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(aCell, 2));
  const stateAttr = new THREE.InstancedBufferAttribute(aState, 3); stateAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aState', stateAttr);
  const wallMat = new THREE.ShaderMaterial({
    uniforms: { atlas: { value: atlas.tex } },
    vertexShader: `attribute vec2 aCell; attribute vec3 aState; varying vec2 vUv; varying vec3 vS; varying vec2 vCell; varying float vFront;
      void main(){ vUv = uv; vS = aState; vCell = aCell; vFront = step(0.5, normal.z);
        gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D atlas; varying vec2 vUv; varying vec3 vS; varying vec2 vCell; varying float vFront;
      void main(){
        float b = vS.x, adm = vS.y, org = vS.z;
        vec3 off = vec3(0.012,0.03,0.08);
        vec3 blue = mix(vec3(0.008,0.04,0.16), vec3(0.25,0.7,1.5), b);
        blue = mix(blue, vec3(1.6,0.55,0.12)*(0.6+b*0.6), org);
        vec2 uv = (vCell + vUv) / vec2(4.,3.); uv.y = 1. - ((vCell.y + 1. - vUv.y) / 3.);
        vec3 ad = pow(texture2D(atlas, uv).rgb, vec3(2.2)) * 1.6;
        vec3 col = mix(blue, ad, adm);
        float edge = smoothstep(0.0, 0.06, vUv.x)*smoothstep(1.0,0.94,vUv.x)*smoothstep(0.0,0.08,vUv.y)*smoothstep(1.0,0.92,vUv.y);
        col *= mix(0.45, 1.0, edge);
        col = mix(off, col, vFront);
        gl_FragColor = vec4(col, 1.); }`,
  });
  const wall = new THREE.InstancedMesh(geo, wallMat, N);
  wall.frustumCulled = false;
  scene.add(wall);
  const wallGlow = glowSprite('#2a7dff', 46, 0.0); wallGlow.position.set(0, Y0, -4); scene.add(wallGlow);

  // ---------- fewer, better: three premium screens + wayfinding
  const stands = [];
  const steel = new THREE.MeshStandardMaterial({ color: '#c9d0dc', metalness: 0.9, roughness: 0.2 });
  [2, 3, 8].forEach((id, i) => {
    const g = new THREE.Group(); scene.add(g);
    const s = adScreen(2.9, 5.1, id, { px: 720, bezel: 0.08, depth: 0.16, intensity: 1.45, frame: '#6f7888', back: false });
    s.position.y = 3.1; g.add(s);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 12), steel); pole.position.y = 0.3; g.add(pole);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.75, 0.06, 40), steel); foot.position.y = 0.03; g.add(foot);
    stands.push({ g, s, x: (i - 1) * 4.6 });
  });
  const signTex = canvasTexture(2048, 220, (c, w, h) => {
    c.fillStyle = '#0b1220'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffcf26';
    c.font = '700 96px "Inter Display", Inter, sans-serif'; c.textBaseline = 'middle';
    // aircraft pictogram
    c.save(); c.translate(110, h / 2); c.rotate(-0.6); c.beginPath(); c.moveTo(-60, 0); c.lineTo(60, 0); c.lineWidth = 16; c.strokeStyle = '#ffcf26'; c.stroke();
    c.beginPath(); c.moveTo(10, 0); c.lineTo(-20, -50); c.lineTo(-5, -50); c.lineTo(35, 0); c.lineTo(-5, 50); c.lineTo(-20, 50); c.closePath(); c.fill(); c.restore();
    c.fillText('Gates C1–C36', 210, h / 2 + 4);
    c.fillText('→', 920, h / 2 + 4);
    c.fillStyle = '#ffffff';
    c.fillText('Baggage reclaim', 1180, h / 2 + 4);
    c.fillText('↓', 1930, h / 2 + 4);
  });
  const sign = new THREE.Group(); scene.add(sign);
  const signBox = new THREE.Mesh(new RoundedBoxGeometry(12.4, 1.45, 0.3, 2, 0.08), new THREE.MeshStandardMaterial({ color: '#0b1220', metalness: 0.6, roughness: 0.3 })); sign.add(signBox);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(12.0, 1.29), new THREE.MeshBasicMaterial({ map: signTex.tex, color: new THREE.Color(1.6, 1.6, 1.6) })); signFace.position.z = 0.16; sign.add(signFace);
  for (const x of [-4, 4]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 6, 8), steel); rod.position.set(x, 3.7, 0); sign.add(rod); }

  const motes = dust(500, [40, 12, 20], '#9cc7ff', 0.05, 91); motes.position.y = 4; scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(1,5,16,.82), rgba(1,5,16,0) 40%)' });
  const title = mk(L, 'title', 'One network'); splitWords(title);
  const co1 = callout(L, 'Sold by audience, in real time', 'Programmatic, measured, connected', '21 airports on one platform, linked to our retail, our events and Visit Malaysia');
  const co2 = callout(L, 'Fewer, better', 'A calmer terminal that earns more', 'Wayfinding first; quality standards at every airport');
  const foot = footnote(L, 'Illustration.');

  const o = new THREE.Object3D(), look = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    const P2 = 6.0;
    const scatter = ease.inCubic(range(lt, P2 - 0.2, P2 + 1.3));
    // camera
    if (lt < P2 + 0.4) {
      const k = ease.inOutSine(range(lt, 0, P2 + 0.4));
      const ang = lerp(-0.42, 0.12, k);
      const d = lerp(17, 19.5, k);
      camera.position.set(Math.sin(ang) * d, lerp(3.0, 3.6, k), Math.cos(ang) * d + 2);
      look.set(lerp(-1.5, 0, k), Y0 - 0.4, 0);
    } else {
      const k = ease.inOutSine(range(lt, P2 + 0.4, 11.8));
      const blend = ease.inOutCubic(range(lt, P2 + 0.4, P2 + 1.6));
      const p1 = new THREE.Vector3(Math.sin(0.12) * 19.5, 3.6, Math.cos(0.12) * 19.5 + 2);
      const p2 = new THREE.Vector3(lerp(-1.2, 1.0, k), lerp(3.4, 3.0, k), lerp(17.0, 14.8, k));
      camera.position.lerpVectors(p1, p2, blend);
      look.set(0, lerp(Y0 - 0.4, 4.0, blend), 0);
    }
    camera.lookAt(look);

    // wall tiles
    tiles.forEach((tl, i) => {
      const { c, rr, th } = tl;
      const dx = c - (COLS - 1) / 2, dy = rr - (ROWS - 1) / 2;
      const dist = Math.sqrt(dx * dx + dy * dy * 2.2);
      const reveal = sstep(dist * 0.09, dist * 0.09 + 0.35, lt - 0.2);
      const wave = 0.5 + 0.5 * Math.sin(c * 0.42 - lt * 2.4 + rr * 0.55) * Math.sin(rr * 0.8 + lt * 1.4 + c * 0.17);
      const per = 1.7 + tl.h * 1.2;
      const adOn = lt > 1.4 + tl.h * 1.6 ? sstep(0.0, 0.08, fract(lt / per + tl.h2)) * (1 - sstep(0.42, 0.5, fract(lt / per + tl.h2))) : 0;
      const adm = adOn * sstep(0.35, 0.65, tl.h + 0.2) * sstep(1.2, 2.5, lt);
      const bandCol = Math.floor(fract(lt * 0.23) * COLS);
      const org = (c === 0 ? 0.9 : 0) + (Math.abs(c - bandCol) < 0.5 ? 0.85 : 0) + (Math.abs(c - ((bandCol + 11) % COLS)) < 0.5 ? 0.6 : 0);
      aState[i * 3] = reveal * (0.08 + 0.92 * wave * wave);
      aState[i * 3 + 1] = adm * reveal;
      aState[i * 3 + 2] = Math.min(1, org) * reveal * sstep(1.0, 2.0, lt);
      const push = (wave * 0.25 + adm * 0.45) * reveal;
      const x = Math.sin(th) * RAD, z = RAD * (1 - Math.cos(th)) + push - (1 - reveal) * 2.5;
      const y = Y0 + dy * GY;
      o.position.set(x, y, z);
      o.rotation.set(0, -th, 0);
      o.scale.setScalar(1);
      if (scatter > 0) {
        const s = scatter * (0.6 + tl.h * 0.8);
        o.position.addScaledVector(tl.dir, s * 22);
        o.position.y += s * s * 4;
        o.rotation.x += tl.spin.x * s; o.rotation.y += tl.spin.y * s; o.rotation.z += tl.spin.z * s;
        o.scale.setScalar(Math.max(0.0001, 1 - scatter));
      }
      o.updateMatrix();
      wall.setMatrixAt(i, o.matrix);
    });
    wall.instanceMatrix.needsUpdate = true;
    stateAttr.needsUpdate = true;
    wallGlow.material.opacity = 0.18 * sstep(0.5, 2, lt) * (1 - scatter);
    wall.visible = scatter < 0.999;

    // premium screens rise
    stands.forEach((st, i) => {
      const a = ease.outCubic(range(lt, P2 + 0.5 + i * 0.25, P2 + 1.9 + i * 0.25));
      st.g.position.set(st.x, -0.3 + (1 - a) * -7, (i === 1 ? -0.6 : 0) + (1 - a) * -3);
      st.g.rotation.y = (1 - i) * 0.12 + (1 - a) * 0.6 * (1 - i);
      st.g.visible = a > 0.001;
      st.s.update(t);
    });
    const sa = ease.outBack(range(lt, P2 + 1.4, P2 + 2.4));
    sign.position.set(0, 6.75 + (1 - sa) * 6, -0.2);
    sign.visible = lt > P2 + 1.3;

    revealWords(title, lt, 0.2, 5.7);
    co1.update(lt, 1.6, 5.7);
    co2.update(lt, P2 + 1.2, 10.9);
    foot.update(lt, 0.8, 10.9);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.8, 0.5, 0.84] };
}
