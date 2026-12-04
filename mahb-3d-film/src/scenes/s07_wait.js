// 0:42 – 0:50  WAIT: the three KLIA photos float as glass cards; digital screens pop out of them in 3D.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { backdrop, glowSprite, toScreen, ease, ep, range, sstep, lerp, clamp, loadTexture, dust, songketTexture } from '../lib.js';
import { layer, mk, setFade, place, callout, footnote } from '../ui.js';
import { adScreen, mirrorFloor } from '../props.js';

const CARDS = [
  { name: 'Departure hall', img: 'assets/photo_departure.jpg', ad: 2, sx: 0.02, sy: 0.26, sw: 2.2, sh: 1.05 },
  { name: 'Gate lounges', img: 'assets/photo_gate.jpg', ad: 4, sx: 0.0, sy: 0.3, sw: 2.6, sh: 1.1 },
  { name: 'Baggage reclaim', img: 'assets/photo_baggage.jpg', ad: 7, sx: 0.0, sy: 0.28, sw: 2.6, sh: 1.1 },
];
const CW = 5.6, CH = 4.0;

export default async function wait(ctx) {
  const start = 42.0, end = 50.0;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.add(backdrop('#08214c', '#01040c', '#2f6fff', new THREE.Vector3(0, 0.25, -1), 0.1, 3));
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 500);
  scene.add(new THREE.HemisphereLight('#9cc4ff', '#000000', 0.5));
  const key = new THREE.DirectionalLight('#ffffff', 1.4); key.position.set(-5, 8, 10); scene.add(key);

  scene.add(mirrorFloor(-0.4, 120, '#8a93a6', 0.72));

  // dwell-time clock ring floating behind the cards, etched with a songket motif disc
  const ring = new THREE.Group(); ring.position.set(0, 4.3, -9); scene.add(ring);
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#4f8dff').multiplyScalar(0.9), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
  ring.add(new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.025, 8, 200), ringMat));
  ring.add(new THREE.Mesh(new THREE.TorusGeometry(7.9, 0.012, 8, 200), ringMat));
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, long = i % 5 === 0;
    const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.05, long ? 0.6 : 0.25), ringMat);
    tick.position.set(Math.sin(a) * 8.15, Math.cos(a) * 8.15, 0); tick.rotation.z = -a; ring.add(tick);
  }
  const hand = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 7.6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a3d').multiplyScalar(1.6), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  hand.geometry.translate(0, 3.8, 0); ring.add(hand);
  const sk = songketTexture(512, 'rgba(120,170,255,0.9)');
  const disc = new THREE.Mesh(new THREE.CircleGeometry(7.8, 96), new THREE.MeshBasicMaterial({ map: sk.tex, transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending }));
  sk.tex.wrapS = sk.tex.wrapT = THREE.RepeatWrapping; sk.tex.repeat.set(3, 3);
  ring.add(disc);

  const cards = [];
  for (let i = 0; i < 3; i++) {
    const c = CARDS[i];
    const tex = await loadTexture(c.img);
    const g = new THREE.Group(); scene.add(g);
    const frame = new THREE.Mesh(new RoundedBoxGeometry(CW + 0.24, CH + 0.24, 0.16, 4, 0.1), new THREE.MeshPhysicalMaterial({ color: '#1a2a4a', metalness: 0.7, roughness: 0.25, clearcoat: 1, transparent: true }));
    g.add(frame);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.05, 1.05, 1.05), transparent: true }));
    photo.position.z = 0.085; g.add(photo);
    // glass sheen over the photo
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.035, roughness: 0.05, metalness: 0, clearcoat: 1, envMapIntensity: 1.0, depthWrite: false }));
    sheen.position.z = 0.1; g.add(sheen);
    const scr = adScreen(c.sw, c.sh, c.ad, { px: 720, bezel: 0.06, depth: 0.12, intensity: 1.8, back: false });
    g.add(scr);
    const halo = glowSprite('#ffd4a0', 3.6, 0); g.add(halo);
    cards.push({ ...c, g, frame, photo, scr, halo, base: new THREE.Vector3((i - 1) * 6.25, 4.15, i === 1 ? -0.6 : 0.2), ry: (1 - i) * 0.2 });
  }
  const motes = dust(500, [40, 14, 20], '#a8ccff', 0.05, 72); motes.position.y = 4; scene.add(motes);

  // ---------- UI
  const L = layer();
  mk(L, 'shade', '', { background: 'linear-gradient(0deg, rgba(1,5,16,.7), rgba(1,5,16,0) 38%)' });
  cards.forEach(c => { c.lab = mk(L, 'label', c.name, { font: "700 30px 'Inter Display'" }); });
  const co = callout(L, 'Wait', 'Where passengers dwell', 'Gate lounges, departure hall, baggage reclaim: high-impact digital where people have time');
  const foot = footnote(L, 'Illustration on photos of KLIA. Photos: Malaysia Airports.');

  const look = new THREE.Vector3(), v = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    ring.rotation.z = -lt * 0.05;
    hand.rotation.z = -lt * 0.9;
    const k = ease.inOutSine(range(lt, 0, 8));
    camera.position.set(lerp(-2.0, 1.6, k), lerp(3.4, 3.0, k), lerp(23.5, 21.5, k));
    look.set(lerp(-0.4, 0.3, k), 2.2, 0);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    cards.forEach((c, i) => {
      const tin = 0.15 + i * 0.32;
      const a = ease.outCubic(range(lt, tin, tin + 1.2));
      c.g.position.set(c.base.x + (1 - a) * (i - 1) * 3, c.base.y + Math.sin(t * 0.9 + i * 2) * 0.08 + (1 - a) * -1.2, c.base.z - (1 - a) * 10);
      c.g.rotation.set((1 - a) * 0.5, c.ry + (1 - a) * (i - 1) * 0.9 + Math.sin(t * 0.5 + i) * 0.03, 0);
      c.frame.material.opacity = a; c.photo.material.opacity = a;
      // screen pops out of the photo
      const pop = ease.outBack(range(lt, 1.6 + i * 0.35, 2.4 + i * 0.35));
      const on = sstep(1.7 + i * 0.35, 2.1 + i * 0.35, lt);
      c.scr.position.set((c.sx) * CW, c.sy * CH, 0.12 + pop * 0.9);
      c.scr.scale.setScalar(Math.max(0.001, 0.75 + 0.25 * pop));
      c.scr.visible = lt > 1.55 + i * 0.35;
      c.scr.setOn(on);
      c.scr.update(t);
      c.halo.position.copy(c.scr.position); c.halo.position.z -= 0.2;
      c.halo.material.opacity = 0.55 * on;
      const sp = toScreen(v.set(c.g.position.x - CW / 2, c.g.position.y - CH / 2 - 0.25, c.g.position.z), camera);
      place(c.lab, sp.x, sp.y + 4, 'topleft');
      setFade(c.lab, lt, tin + 0.7, 7.75, { dy: 12, blur: 6 });
    });
    co.update(lt, 1.0, 7.75);
    foot.update(lt, 0.8, 7.75);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.7, 0.5, 0.88] };
}
