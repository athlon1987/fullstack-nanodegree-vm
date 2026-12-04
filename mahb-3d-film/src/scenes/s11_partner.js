// 1:08 – 1:15  A long-term partner, not just the highest bid: four glass monoliths, each holding a floating 3D icon.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { backdrop, glowSprite, toScreen, ease, ep, range, sstep, lerp, clamp, dust, songketTexture } from '../lib.js';
import { layer, mk, setFade, revealWords, splitWords, place, footnote } from '../ui.js';
import { mirrorFloor } from '../props.js';

const WORDS = [['Invest', 'in the estate, for the whole term'], ['Innovate', 'formats, experiences, ideas'], ['Measure', 'every audience, every screen'], ['Share', 'the data, the upside, the plan']];

export default async function partner(ctx) {
  const start = 68.0, end = 74.9;
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;
  scene.add(backdrop('#071c42', '#01040c', '#ff8a3d', new THREE.Vector3(0, 0.05, -1), 0.12, 10));
  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 500);
  scene.add(new THREE.HemisphereLight('#9cc4ff', '#000000', 0.5));
  const key = new THREE.DirectionalLight('#ffffff', 1.6); key.position.set(-6, 9, 9); scene.add(key);
  const warm = new THREE.PointLight('#ff8a3d', 40, 30, 2); warm.position.set(0, 4, 3); scene.add(warm);
  scene.add(mirrorFloor(0, 120, '#8a93a6', 0.7));

  // songket-etched back wall in gold
  const sk = songketTexture(512, 'rgba(255,180,90,1)');
  sk.tex.wrapS = sk.tex.wrapT = THREE.RepeatWrapping; sk.tex.repeat.set(10, 3);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: sk.tex }, uA: { value: 0 }, uT: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float uA, uT; varying vec2 vUv; void main(){ float a = texture2D(map, vUv*vec2(10.,3.)).a;
      float sweep = smoothstep(0.15, 0., abs(vUv.x - fract(uT*0.12)*1.4 + 0.2));
      float fade = smoothstep(0.25,0.6,vUv.y)*smoothstep(1.0,0.7,vUv.y)*smoothstep(0.,0.35,vUv.x)*smoothstep(1.,0.65,vUv.x);
      gl_FragColor = vec4(vec3(1.0,0.78,0.45)*(0.3 + sweep*1.6), a*fade*uA); }`,
  }));
  back.position.set(0, 7, -8); scene.add(back);

  const glass = new THREE.MeshPhysicalMaterial({ color: '#d8e8ff', metalness: 0, roughness: 0.08, transmission: 1, thickness: 0.8, ior: 1.45, clearcoat: 1, envMapIntensity: 1.2, attenuationColor: new THREE.Color('#6fa8ff'), attenuationDistance: 3 });
  const orange = new THREE.MeshPhysicalMaterial({ color: '#ff8a3d', emissive: '#ff6a1f', emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.2, clearcoat: 1 });
  const gold = new THREE.MeshPhysicalMaterial({ color: '#ffc46b', metalness: 1, roughness: 0.18, clearcoat: 1, emissive: '#6a3a00', emissiveIntensity: 0.4 });
  const cyan = new THREE.MeshPhysicalMaterial({ color: '#8fd3ff', emissive: '#2a8bff', emissiveIntensity: 1.2, metalness: 0.2, roughness: 0.2 });

  const icons = [
    () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 48), gold); c.position.set((i % 2) * 0.06, -0.45 + i * 0.17, 0); g.add(c); } const ar = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 32), orange); ar.position.set(0.55, 0.6, 0); g.add(ar); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 16), orange); sh.position.set(0.55, 0.2, 0); g.add(sh); return g; },
    () => { const g = new THREE.Group(); const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb070').multiplyScalar(2), wireframe: true })); g.add(ico); const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 3), orange); g.add(core); g.userData.spin = ico; return g; },
    () => { const g = new THREE.Group(); const arc = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.07, 16, 64, Math.PI * 1.5), cyan); arc.rotation.z = -Math.PI * 0.25; g.add(arc); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.03, 12, 64), new THREE.MeshStandardMaterial({ color: '#33415c', metalness: 0.8, roughness: 0.3 })); g.add(ring); const needle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.05), orange); needle.geometry.translate(0, 0.27, 0); g.add(needle); g.userData.needle = needle; return g; },
    () => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.08, 20, 64), orange); a.position.x = -0.25; g.add(a); const b = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.08, 20, 64), cyan); b.position.x = 0.25; b.rotation.y = Math.PI / 2; g.add(b); return g; },
  ];
  const pillars = WORDS.map((w, i) => {
    const g = new THREE.Group(); scene.add(g);
    const slab = new THREE.Mesh(new RoundedBoxGeometry(2.2, 3.4, 0.7, 4, 0.14), glass); slab.position.y = 1.7; g.add(slab);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.04, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a3d').multiplyScalar(3) })); edge.position.y = 0.04; g.add(edge);
    const icon = icons[i](); icon.position.set(0, 1.9, 0); g.add(icon);
    const halo = glowSprite(i % 2 ? '#5fb4ff' : '#ff9a50', 3.4, 0.35); halo.position.set(0, 1.9, -0.6); g.add(halo);
    return { g, icon, halo, x: (i - 1.5) * 3.3 };
  });
  const motes = dust(500, [30, 10, 16], '#ffd2a0', 0.05, 101); motes.position.y = 4; scene.add(motes);

  // ---------- UI
  const L = layer();
  const head = mk(L, '', 'We want a long-term partner, not just the highest bid.', { left: '0', width: '1920px', textAlign: 'center', top: '150px', font: "700 54px 'Inter Display'", letterSpacing: '-0.02em', textShadow: '0 4px 30px rgba(0,8,30,.8)' });
  splitWords(head);
  const sub = mk(L, '', 'The operator we choose will…', { left: '0', width: '1920px', textAlign: 'center', top: '232px', font: '400 28px Inter', color: '#c9d8f3', textShadow: '0 2px 18px rgba(0,8,30,.9)' });
  pillars.forEach((p, i) => {
    p.w = mk(L, '', WORDS[i][0], { font: "800 46px 'Inter Display'", color: '#ff7a2e', letterSpacing: '-0.02em', textShadow: '0 0 30px rgba(255,122,46,.35)' });
    p.d = mk(L, '', WORDS[i][1], { font: '400 19px Inter', color: '#c9d8f3', whiteSpace: 'nowrap' });
  });
  const foot = footnote(L, 'Illustration.');

  const look = new THREE.Vector3(), v = new THREE.Vector3();
  function update(lt, t) {
    motes.material.uniforms.uTime.value = t;
    back.material.uniforms.uA.value = sstep(0.3, 1.5, lt) * 0.13;
    back.material.uniforms.uT.value = lt;
    const k = ease.inOutSine(range(lt, 0, 6.9));
    camera.position.set(lerp(-2.2, 1.6, k), lerp(4.6, 3.6, k), lerp(17.5, 15.2, k));
    look.set(lerp(-0.3, 0.3, k), 1.8, 0);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    pillars.forEach((p, i) => {
      const tin = 1.0 + i * 0.55;
      const a = ease.outCubic(range(lt, tin, tin + 1.0));
      p.g.position.set(p.x, (1 - a) * -4.2, 0);
      p.g.rotation.y = (1 - a) * 0.8 + Math.sin(t * 0.6 + i) * 0.04;
      p.g.visible = a > 0.001;
      p.icon.rotation.y = t * 0.8 + i;
      p.icon.position.y = 1.9 + Math.sin(t * 1.4 + i) * 0.08;
      if (p.icon.userData.spin) p.icon.userData.spin.rotation.x = t * 0.7;
      if (p.icon.userData.needle) { p.icon.rotation.y = Math.sin(t * 0.7) * 0.5; p.icon.userData.needle.rotation.z = -1.2 + Math.sin(t * 1.8) * 0.4 + a * 0.8; }
      p.halo.material.opacity = 0.35 * a;
      const sp = toScreen(v.set(p.x, -0.15, 0.4), camera);
      place(p.w, sp.x, sp.y + 34, 'center');
      place(p.d, sp.x, sp.y + 82, 'center');
      setFade(p.w, lt, tin + 0.25, 6.6, { dy: 18, blur: 8 });
      setFade(p.d, lt, tin + 0.45, 6.6, { dy: 10, blur: 5 });
    });
    revealWords(head, lt, 0.3, 6.6);
    setFade(sub, lt, 0.95, 6.6, { dy: 12, blur: 6 });
    foot.update(lt, 0.8, 6.6);
  }

  return { start, end, scene, camera, layer: L, update, bloom: [0.7, 0.5, 0.86] };
}
