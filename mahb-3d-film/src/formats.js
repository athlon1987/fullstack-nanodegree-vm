// State-of-the-art formats: anamorphic 3D LED corner displays (interior-mapped so the screen has real depth
// from any viewpoint) and the hero objects that burst out of them.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, glowSprite } from './lib.js';

// back-wall artwork for the virtual room inside the 3D display
function roomArt(kind) {
  return canvasTexture(1024, 640, (c, w, h) => {
    if (kind === 'orchid') {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a0626'); g.addColorStop(0.55, '#5a1747'); g.addColorStop(1, '#c2557f');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const r = c.createRadialGradient(w * 0.5, h * 0.62, 0, w * 0.5, h * 0.62, h * 0.7); r.addColorStop(0, 'rgba(255,220,235,.95)'); r.addColorStop(0.35, 'rgba(255,140,190,.45)'); r.addColorStop(1, 'rgba(255,120,180,0)');
      c.fillStyle = r; c.fillRect(0, 0, w, h);
      c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.95)'; c.font = "300 88px 'Inter Display'"; c.fillText('Eau de Orchid', w / 2, h * 0.2);
      c.font = '600 26px Inter'; c.fillStyle = 'rgba(255,230,240,.85)'; c.fillText('T H E   N E W   F R A G R A N C E', w / 2, h * 0.28);
    } else {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#031028'); g.addColorStop(0.6, '#0b3c8a'); g.addColorStop(1, '#43a7ff');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const r = c.createRadialGradient(w * 0.5, h * 0.6, 0, w * 0.5, h * 0.6, h * 0.75); r.addColorStop(0, 'rgba(220,240,255,.9)'); r.addColorStop(0.4, 'rgba(90,170,255,.4)'); r.addColorStop(1, 'rgba(60,140,255,0)');
      c.fillStyle = r; c.fillRect(0, 0, w, h);
      c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = "800 84px 'Inter Display'"; c.fillText('Fly further.', w / 2, h * 0.2);
      c.font = '600 26px Inter'; c.fillStyle = 'rgba(220,240,255,.85)'; c.fillText('N E W   R O U T E S   F R O M   K U L', w / 2, h * 0.28);
    }
  }).tex;
}

// A box of LED faces. faces: subset of ['front','left','right']. Box local: x∈[-w/2,w/2], y∈[-h/2,h/2], z∈[-d/2,d/2].
export function anamorphicBox({ w = 6, h = 4, d = 6, faces = ['front', 'left'], kind = 'orchid', tint = '#ff8fc0' } = {}) {
  const g = new THREE.Group();
  const art = roomArt(kind);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uSize: { value: new THREE.Vector3(w, h, d) }, uCam: { value: new THREE.Vector3() }, uArt: { value: art }, uTime: { value: 0 }, uOn: { value: 1 }, uTint: { value: new THREE.Color(tint) }, uI: { value: 1.35 } },
    vertexShader: `varying vec3 vL; varying vec2 vUv; void main(){ vL = position; vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 uSize, uCam, uTint; uniform sampler2D uArt; uniform float uTime, uOn, uI; varying vec3 vL; varying vec2 vUv;
      float grid(vec2 c, float k){ vec2 f = abs(fract(c*k) - 0.5); vec2 fw = fwidth(c*k)*1.2; vec2 l = smoothstep(fw, vec2(0.), 0.5 - f); return max(l.x, l.y); }
      void main(){
        vec3 hs = uSize*0.5;
        // the face itself sits on the box surface; push the start point a hair inside
        vec3 dir = normalize(vL - uCam);
        vec3 p = vL + dir*0.001;
        vec3 b = mix(-hs, hs, step(vec3(0.), dir));
        vec3 tf = abs(b - p) / max(abs(dir), vec3(1e-4));
        float t = clamp(min(min(tf.x, tf.y), tf.z), 0., 60.);
        vec3 q = p + dir*t;
        vec3 col;
        vec3 deep = vec3(0.05,0.01,0.08);
        if (t == tf.z) {                       // back wall: artwork
          vec2 uv = vec2(q.x/uSize.x + 0.5, q.y/uSize.y + 0.5);
          col = pow(texture2D(uArt, uv).rgb, vec3(2.2)) * 1.25;
          col += uTint * grid(q.xy, 1.0) * 0.18;
        } else if (t == tf.y) {                // floor / ceiling
          vec2 c = q.xz;
          float fl = step(q.y, 0.);
          col = mix(deep*0.6, uTint*0.25, fl*0.5);
          col += uTint * grid(c, 1.0) * mix(0.25, 0.9, fl);
          float pool = exp(-dot(q.xz - vec2(0., -hs.z*0.3), q.xz - vec2(0., -hs.z*0.3)) * 0.18) * fl;
          col += vec3(1.,0.8,0.9) * pool * 0.9;
        } else {                               // side walls
          vec2 c = q.zy;
          col = mix(deep, uTint*0.35, 0.5 + 0.5*q.y/uSize.y);
          col += uTint * grid(c, 1.0) * 0.55;
        }
        // a light sweep travelling through the room
        float sw = smoothstep(0.35, 0., abs(fract(uTime*0.22) * (uSize.z*2.) - uSize.z - q.z));
        col += uTint * sw * 0.35;
        col *= exp(-t*0.035);
        // LED pixel structure and power-on wipe
        float px = 0.86 + 0.14*step(0.18, fract(vUv.x*360.))*step(0.18, fract(vUv.y*240.));
        float on = smoothstep(0., 0.08, uOn*1.1 - (1. - vUv.y));
        gl_FragColor = vec4(mix(vec3(0.004,0.006,0.012), col*uI*px, on), 1.);
      }`,
  });
  mat.extensions = { derivatives: true };
  const steel = new THREE.MeshStandardMaterial({ color: '#1a1d24', metalness: 0.7, roughness: 0.35 });
  const shell = new THREE.Mesh(new THREE.BoxGeometry(w * 0.995, h * 0.995, d * 0.995), steel); g.add(shell);
  const mk = (W, H, pos, rotY) => {
    // geometry in box-local coordinates so vL is the true surface point
    const pg = new THREE.PlaneGeometry(W, H); pg.rotateY(rotY); pg.translate(pos.x, pos.y, pos.z);
    const m = new THREE.Mesh(pg, mat); g.add(m); return m;
  };
  const e = 0.004;
  if (faces.includes('front')) mk(w, h, new THREE.Vector3(0, 0, d / 2 + e), 0);
  if (faces.includes('left')) mk(d, h, new THREE.Vector3(-w / 2 - e, 0, 0), -Math.PI / 2);
  if (faces.includes('right')) mk(d, h, new THREE.Vector3(w / 2 + e, 0, 0), Math.PI / 2);
  // slim bright edge frames
  const edge = new THREE.MeshBasicMaterial({ color: new THREE.Color('#d9dee8').multiplyScalar(0.6) });
  const T = 0.07;
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(T, h + T, T), edge); b.position.set(sx * w / 2, 0, sz * d / 2); g.add(b); }
  for (const y of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(w + T, T, T), edge); a.position.set(0, y * h / 2, d / 2); g.add(a);
    const a2 = a.clone(); a2.position.z = -d / 2; g.add(a2);
    const c = new THREE.Mesh(new THREE.BoxGeometry(T, T, d + T), edge); c.position.set(-w / 2, y * h / 2, 0); g.add(c);
    const c2 = c.clone(); c2.position.x = w / 2; g.add(c2);
  }
  const halo = glowSprite(tint, Math.max(w, h) * 2.4, 0.1); halo.position.z = 0; g.add(halo);
  const inv = new THREE.Matrix4(), v = new THREE.Vector3();
  g.update = (t, camera) => {
    g.updateMatrixWorld();
    inv.copy(g.matrixWorld).invert();
    mat.uniforms.uCam.value.copy(v.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv));
    mat.uniforms.uTime.value = t;
  };
  g.setOn = x => { mat.uniforms.uOn.value = x; halo.material.opacity = 0.1 * x; };
  g.userData = { mat };
  return g;
}

// Eau de Orchid: a faceted glass bottle with a gold cap, pink liquid and orchid petals
export function perfumeBottle() {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: '#ffd6e6', metalness: 0.05, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.45, envMapIntensity: 1.3, depthWrite: false });
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.7, 2.2, 0.95, 4, 0.22), glass); body.renderOrder = 2; g.add(body);
  const liquid = new THREE.Mesh(new RoundedBoxGeometry(1.42, 1.55, 0.7, 3, 0.16), new THREE.MeshStandardMaterial({ color: '#ff5f9e', emissive: new THREE.Color('#ff3d8a'), emissiveIntensity: 0.28, roughness: 0.2, metalness: 0.1, envMapIntensity: 1.2 }));
  liquid.position.y = -0.25; g.add(liquid);
  const gold = new THREE.MeshPhysicalMaterial({ color: '#e7bd6a', metalness: 1, roughness: 0.18, clearcoat: 0.6, envMapIntensity: 1.6 });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.22, 24), gold); neck.position.y = 1.2; g.add(neck);
  const cap = new THREE.Mesh(new RoundedBoxGeometry(0.85, 0.75, 0.85, 3, 0.12), gold); cap.position.y = 1.68; g.add(cap);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.32), new THREE.MeshBasicMaterial({ map: canvasTexture(512, 180, (c, w, h) => { c.fillStyle = '#f6e4c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#6b2a44'; c.textAlign = 'center'; c.font = "300 64px 'Inter Display'"; c.fillText('Eau de Orchid', w / 2, h * 0.62); }).tex }));
  label.position.set(0, -0.15, 0.481); g.add(label);
  return g;
}

// soft orchid petals for bursts (instanced)
export function petals(n = 80, color = '#ff9cc6', seed = 5) {
  const geo = new THREE.PlaneGeometry(0.28, 0.42, 1, 3);
  { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -y * y * 0.6); } geo.computeVertexNormals(); }
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: 0.35, roughness: 0.6, side: THREE.DoubleSide }), n);
  let r = seed; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const P = []; for (let i = 0; i < n; i++) P.push({ d: new THREE.Vector3(rnd() - 0.5, rnd() - 0.3, rnd() * 0.8 + 0.2).normalize(), sp: 2 + rnd() * 4, rot: new THREE.Vector3(rnd() * 6, rnd() * 6, rnd() * 6), s: 0.6 + rnd() * 0.8 });
  const o = new THREE.Object3D();
  m.frustumCulled = false;
  // k: burst progress in seconds since release; origin and a forward axis in the parent space
  m.burst = (k, origin, fwd = new THREE.Vector3(0, 0, 1)) => {
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), fwd.clone().normalize());
    P.forEach((p, i) => {
      const dd = p.d.clone().applyQuaternion(q);
      const dist = p.sp * (1 - Math.exp(-k * 1.4)) * 1.2;
      o.position.copy(origin).addScaledVector(dd, dist); o.position.y -= 0.35 * k * k * 0.3;
      o.rotation.set(p.rot.x + k * 1.3, p.rot.y + k * 0.9, p.rot.z + k * 1.1);
      o.scale.setScalar(k > 0 ? p.s * Math.min(1, k * 3) * Math.max(0, 1 - Math.max(0, k - 3.2) * 0.8) : 0.0001);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  m.burst(0, new THREE.Vector3());
  return m;
}
